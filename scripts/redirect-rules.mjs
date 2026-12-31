// Regra de redirecionamento com :splat que dá para conferir. O Cloudflare Pages lê o _redirects de
// cima para baixo e para na primeira que casa; uma regra A/* B/:splat manda A/x para B/x sem que o
// build saiba quais x existem. Ela só entra quando nenhum B/x é, por sua vez, um redirecionamento
// (senão vira corrente de 301) ou quando o A/x desse caso tem linha fixa antes, que vence.
// Uso: checkSplatRules(linhas do _redirects já quebradas em [de, para, código], conjunto de rotas).

/** Problemas das regras com :splat. `routes` é o conjunto de páginas do build (caminho sem domínio). */
export function checkSplatRules(lines, routes) {
  const problems = [];
  const staticAt = new Map();
  lines.forEach(([from], index) => { if (!from.includes("*") && !from.includes(":")) staticAt.set(from, index); });
  const lastStatic = Math.max(-1, ...staticAt.values());
  lines.forEach(([from, to], index) => {
    if (!to?.includes(":splat")) return;
    const source = /^(.*)\/\*$/.exec(from)?.[1];
    const target = /^(.*)\/:splat$/.exec(to)?.[1];
    if (source === undefined || target === undefined) { problems.push(`${from} ${to}: :splat só na forma A/* B/:splat`); return; }
    if (index < lastStatic) problems.push(`${from} ${to}: regra com :splat antes de linha fixa; as fixas vêm primeiro para vencer`);
    for (const route of routes) if (route.startsWith(`${source}/`)) problems.push(`${from} ${to}: ${route} é página e cai na regra`);
    if (![...routes].some((route) => route.startsWith(`${target}/`))) problems.push(`${from} ${to}: nenhuma página em ${target}/`);
    for (const [other, at] of staticAt) {
      if (!other.startsWith(`${target}/`)) continue;
      const before = staticAt.get(`${source}/${other.slice(target.length + 1)}`);
      if (before === undefined || before > index) problems.push(`corrente: ${source}/${other.slice(target.length + 1)} → ${other} → ${lines[at][1]}; falta a linha fixa ${source}/${other.slice(target.length + 1)} antes da regra ${from}`);
    }
  });
  return problems;
}
