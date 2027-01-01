// Decide, num PR, se o CI precisa dos jobs de navegador e de consumidores. Eles levam quase todo o
// tempo da rodada e só testam o pacote, as stories e o site; PR que mexe só em spec, processo ou
// teste de node roda apenas o job check. Push no main, tags e a preparação da versão rodam tudo.
// Na dúvida (evento desconhecido, diff que falhou ou vazio), roda tudo.
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// Nada aqui chega ao pacote, às stories ou ao site.
const OUTSIDE_BROWSER = [/^openspec\//, /^\.agents\//, /^\.claude\//, /^\.kiro\//, /^tests\/[^/]+\.test\.mjs$/];

// Arquivo que não vai para o repositório público também não é testado pelo navegador de lá.
const isPublic = existsSync(new URL('./public-tree.mjs', import.meta.url))
  ? (await import('./public-tree.mjs')).isPublic
  : () => true;

export function scope({ event, files, isPublicFile = () => true }) {
  const all = { browser: true, consumers: true };
  if (event !== 'pull_request' || !Array.isArray(files) || files.length === 0) return all;
  const touches = files.some(file => isPublicFile(file) && !OUTSIDE_BROWSER.some(pattern => pattern.test(file)));
  return { browser: touches, consumers: touches };
}

// Tag aprovado/v* cuja árvore é idêntica à de um PR que passou inteiro não roda a suíte de novo
// (decisão de 23/12/2026). Cada rodada de PR guarda a árvore que testou num artefato
// `arvore-<sha>`: é a árvore do merge de teste, a mesma que o merge commit deixa na branch.
// Vale só um run do pull_request deste workflow, concluído com sucesso, em que todo job passou.
// Pulado só se aceita quando é o gêmeo do outro runner (check, browser e consumers existem para o
// GitHub e para o Mac com o mesmo nome; um deles sempre fica de fora pela variável CI_RUNNER) e o
// do mesmo nome passou. Job pulado pelo escopo do PR (os dois gêmeos de fora) não vale.
// Na dúvida, roda: qualquer erro de API ou dado que falte cai em rodar tudo.
export const REQUIRED_JOBS = ['scope', 'check', 'browser', 'consumers'];
// Jobs da publicação só do site que pulam por condição num PR verde: a volta só roda se algo reprovou,
// e os cartões ficam de fora sem o runner do Mac. Sem esta lista, o preparar da 1.52.0 não achou o
// gêmeo do PR 218 e rodou a suíte inteira de novo (53 min).
export const CONDITIONAL_JOBS = ['volta do site', 'cartões do site'];
export function greenTwin(run, jobs) {
  if (!run || run.event !== 'pull_request' || run.status !== 'completed' || run.conclusion !== 'success') return false;
  if (!Array.isArray(jobs) || jobs.length === 0) return false;
  const passed = new Set(jobs.filter(job => job.conclusion === 'success').map(job => job.name));
  if (!REQUIRED_JOBS.every(name => passed.has(name))) return false;
  return jobs.every(job => job.conclusion === 'success' || (job.conclusion === 'skipped' && (passed.has(job.name) || CONDITIONAL_JOBS.includes(job.name))));
}

function gh(path) {
  return JSON.parse(execFileSync('gh', ['api', '-H', 'Accept: application/vnd.github+json', path], { encoding: 'utf8', maxBuffer: 1 << 26 }));
}

export function replacementRun({ tree, repo, workflowPath, api = gh }) {
  const artifacts = api(`repos/${repo}/actions/artifacts?name=arvore-${tree}&per_page=100`).artifacts ?? [];
  for (const artifact of artifacts) {
    const id = artifact.workflow_run?.id;
    if (!id) continue;
    const run = api(`repos/${repo}/actions/runs/${id}`);
    if (run.path !== workflowPath) continue;
    const jobs = api(`repos/${repo}/actions/runs/${id}/jobs?filter=latest&per_page=100`).jobs;
    if (greenTwin(run, jobs)) return run;
  }
  return null;
}

// Repositório público: main e tag vX.Y.Z recebem o MESMO commit que já passou inteiro na branch
// candidato/vX.Y.Z (o promote empurra a candidata, espera o CI dela e só então avança o main e cria a
// tag). Rodar tudo de novo no main e na tag custava ~20 min por versão (1.43.0 a 1.48.0), duas vezes,
// sobre um SHA idêntico, e segurava o Release, que espera este workflow. Vale só um run de push deste
// workflow numa branch candidato/*, com o mesmo SHA, concluído com sucesso e com todo job verde.
export function greenCandidate(run, jobs, sha) {
  if (!run || run.event !== 'push' || run.status !== 'completed' || run.conclusion !== 'success') return false;
  if (run.head_sha !== sha || !String(run.head_branch ?? '').startsWith('candidato/')) return false;
  if (!Array.isArray(jobs) || jobs.length === 0) return false;
  const passed = new Set(jobs.filter(job => job.conclusion === 'success').map(job => job.name.replace(/ \(.*\)$/, '')));
  if (!REQUIRED_JOBS.every(name => passed.has(name))) return false;
  return jobs.every(job => job.conclusion === 'success' || job.conclusion === 'skipped');
}

export function candidateRun({ sha, repo, workflowPath, api = gh }) {
  const runs = api(`repos/${repo}/actions/runs?head_sha=${sha}&event=push&status=success&per_page=100`).workflow_runs ?? [];
  for (const run of runs) {
    if (run.path !== workflowPath) continue;
    const jobs = api(`repos/${repo}/actions/runs/${run.id}/jobs?filter=latest&per_page=100`).jobs;
    if (greenCandidate(run, jobs, sha)) return run;
  }
  return null;
}

// Sem detecção de renomeação: mover um arquivo do pacote para a lista de fora tem que contar
// o caminho antigo também.
function changedFiles(base) {
  try {
    execFileSync('git', ['fetch', '-q', '--no-tags', 'origin', base], { stdio: 'ignore' });
    return execFileSync('git', ['diff', '--name-only', '--no-renames', `origin/${base}...HEAD`], { encoding: 'utf8' }).split('\n').filter(Boolean);
  } catch {
    return null;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const event = process.env.GITHUB_EVENT_NAME;
  const files = event === 'pull_request' ? changedFiles(process.env.GITHUB_BASE_REF) : null;
  let result = { check: true, ...scope({ event, files, isPublicFile: isPublic }) };
  if (event === 'push' && (process.env.GITHUB_REF ?? '').startsWith('refs/tags/aprovado/')) {
    try {
      const tree = execFileSync('git', ['rev-parse', 'HEAD^{tree}'], { encoding: 'utf8' }).trim();
      const run = replacementRun({ tree, repo: process.env.GITHUB_REPOSITORY, workflowPath: '.github/workflows/ci.yml' });
      if (run) {
        console.log(`Árvore ${tree} idêntica à do run ${run.id} do PR (${run.html_url}), com todos os jobs verdes: ele vale no lugar desta tag.`);
        result = { check: false, browser: false, consumers: false };
      } else console.log(`Nenhum run de PR verde e completo com a árvore ${tree}: a tag roda tudo.`);
    } catch (error) {
      console.log(`Não deu para conferir um run de PR equivalente (${error.message.split('\n')[0]}): a tag roda tudo.`);
    }
  }
  const ref = process.env.GITHUB_REF ?? '';
  if (event === 'push' && (ref === 'refs/heads/main' || /^refs\/tags\/v\d/.test(ref))) {
    try {
      const sha = process.env.GITHUB_SHA;
      const run = candidateRun({ sha, repo: process.env.GITHUB_REPOSITORY, workflowPath: '.github/workflows/ci.yml' });
      if (run) {
        console.log(`Commit ${sha} já passou inteiro na ${run.head_branch} (run ${run.id}, ${run.html_url}): ele vale no lugar deste push.`);
        result = { check: false, browser: false, consumers: false };
      } else console.log(`Nenhuma candidata verde com o commit ${sha}: este push roda tudo.`);
    } catch (error) {
      console.log(`Não deu para conferir a candidata (${error.message.split('\n')[0]}): este push roda tudo.`);
    }
  }
  const lines = Object.entries(result).map(([job, run]) => `${job}=${run}`);
  console.log(lines.join(' '), files ? `(${files.length} arquivos)` : '');
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, lines.join('\n') + '\n');
}
