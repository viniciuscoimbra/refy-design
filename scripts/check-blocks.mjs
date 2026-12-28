import assert from 'node:assert/strict';
import {
  mkdirSync,
  mkdtempSync,
  copyFileSync,
  cpSync,
  readdirSync,
  statSync,
  readFileSync,
  writeFileSync,
  symlinkSync,
  rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
const temp = mkdtempSync(join(tmpdir(), 'refy-block-consumer-'));
try {
  const sources = readdirSync('src/blocks');
  for (const name of sources) {
    // Pastas de assets (como photos/ e media/) vão inteiras; os blocos importam fotos, vídeo e áudio delas.
    if (statSync(`src/blocks/${name}`).isDirectory()) { cpSync(`src/blocks/${name}`, join(temp, name), { recursive: true }); continue; }
    if (name.endsWith('.webp')) { copyFileSync(`src/blocks/${name}`,join(temp,name)); continue; }
    const source = readFileSync(`src/blocks/${name}`, 'utf8').replace(
      /from ['"]\.\.\/index['"]/g,
      "from '@refy-design/web'",
    );
    assert(!source.includes('../index'), name);
    writeFileSync(join(temp, name), source);
  }
  symlinkSync(resolve('node_modules'), join(temp, 'node_modules'), 'dir');
  writeFileSync(
    join(temp, 'css.d.ts'),
    "declare module '*.module.css' { const classes: Record<string,string>; export default classes; } declare module '*.webp' { const url: string; export default url; } declare module '*.jpg' { const url: string; export default url; } declare module '*.webm' { const url: string; export default url; } declare module '*.mp4' { const url: string; export default url; } declare module '*.mp3' { const url: string; export default url; } declare module '*.vtt' { const url: string; export default url; }",
  );
  writeFileSync(
    join(temp, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: {
        target: 'ES2020',
        module: 'ESNext',
        moduleResolution: 'Bundler',
        jsx: 'react-jsx',
        strict: true,
        skipLibCheck: true,
        noEmit: true,
        resolveJsonModule: true,
        allowSyntheticDefaultImports: true,
        paths: { '@refy-design/web': [resolve('dist/index.d.ts')] },
      },
      include: ['*.tsx', '*.d.ts'],
    }),
  );
  execFileSync(
    process.execPath,
    [
      resolve('node_modules/typescript/bin/tsc'),
      '-p',
      join(temp, 'tsconfig.json'),
    ],
    { stdio: 'inherit' },
  );
  console.log(
    'OK: arquivos copiáveis de todos os blocks compilam como consumidor do contrato público, com CSS e JSON locais.',
  );
  // Os arquivos que o template entrega (ai/templates/<id>.json) também compilam sozinhos, sem as
  // pastas photos/ e media/ do repositório: quem copia recebe só eles.
  const kit = join(temp, 'kit');
  for (const file of readdirSync('ai/templates').filter((name) => name.endsWith('.json'))) {
    const { id, files } = JSON.parse(readFileSync(join('ai/templates', file), 'utf8'));
    for (const [name, source] of Object.entries(files ?? {})) {
      mkdirSync(dirname(join(kit, id, name)), { recursive: true });
      writeFileSync(join(kit, id, name), source);
    }
  }
  copyFileSync(join(temp, 'css.d.ts'), join(kit, 'css.d.ts'));
  const kitConfig = JSON.parse(readFileSync(join(temp, 'tsconfig.json'), 'utf8'));
  kitConfig.include = ['**/*.tsx', '**/*.ts'];
  writeFileSync(join(kit, 'tsconfig.json'), JSON.stringify(kitConfig));
  symlinkSync(resolve('node_modules'), join(kit, 'node_modules'), 'dir');
  execFileSync(process.execPath, [resolve('node_modules/typescript/bin/tsc'), '-p', join(kit, 'tsconfig.json')], { stdio: 'inherit' });
  console.log('OK: os arquivos de cada template, como o catálogo entrega, compilam sozinhos.');
} finally {
  rmSync(temp, { recursive: true, force: true });
}
