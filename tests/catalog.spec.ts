import { test, expect } from '@playwright/test';
import type { Locator } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
import { componentAreas, componentCatalog } from '../src/pages/PlaygroundPage/catalog';
import { axeSource } from "./support/axe";
const axe = axeSource;
const url = '/iframe.html?id=verification-component-matrix--matriz&viewMode=story';
// Cada exemplo carrega o próprio pedaço e aparece em lotes. Uma espera só, que confere todas as
// famílias de uma vez e, se estourar, diz quais não abriram. A espera família por família fazia 197
// esperas em série de ~130 ms cada: 28 s antes do axe na candidata da 1.54.0, e crescia a cada
// família nova.
async function demosReady(scope: Locator, entries: { id: string }[]) {
  const ids = entries.map(entry => entry.id);
  await expect.poll(() => scope.evaluate((el, wanted) => wanted.filter(id => !el.querySelector(`[data-component="${id}"] [data-demo-ready]`)), ids), { message: 'exemplos que não abriram', timeout: 20000 }).toEqual([]);
  await expect(scope.locator('[data-demo-ready]')).toHaveCount(entries.length);
}

test('inventário cobre exatamente as famílias e links reais do catálogo', async ({ request }) => {
  const directories = readdirSync('src/components').filter(name => readdirSync(`src/components/${name}`).some(file => file.endsWith('.stories.tsx')));
  expect(componentCatalog.map(entry => entry.id).sort()).toEqual(directories.sort());
  const index = await (await request.get('/index.json')).json();
  for (const entry of componentCatalog) expect(index.entries[entry.storyId], entry.storyId).toBeTruthy();
});


test('galeria mostra o conjunto por nível e busca sem perder o tema', async ({ page }) => {
  await page.goto(`${url}&globals=theme:dark;fonts:studio`);
  const scope = page.getByTestId('playground');
  await expect(scope.getByTestId('component-demo')).toHaveCount(componentCatalog.filter(item => item.level === 'Moléculas').length);
  await scope.getByRole('radio', { name: `All (${componentCatalog.length})`, exact: true }).click();
  await expect(scope.getByTestId('component-demo')).toHaveCount(componentCatalog.length);
  await scope.getByLabel('Search component').fill('ActivityTimeline');
  await expect(scope.getByTestId('component-demo')).toHaveCount(1);
  await expect(scope.getByTestId('component-demo')).toHaveAttribute('data-component', 'EventTimeline');
  await expect(scope.getByTestId('component-demo')).toHaveCSS('font-family', /DM Sans/);
});

// Um grupo do catálogo passa por quatro temas com axe em cada família e por três fontes em três
// larguras. Num teste só, Moléculas chegou a 3,1 min num runner do GitHub, acima dos 180 s: o
// trabalho cresce com o catálogo. Cada tema e as fontes viram um teste próprio, com o mesmo limite.
const levels = [['Átomos', 'Atoms'], ['Moléculas', 'Molecules'], ['Organismos', 'Organisms']] as const;
async function openLevel(page: import('@playwright/test').Page, globals: string, level: string, levelLabel: string) {
  const scope = page.getByTestId('playground');
  const entries = componentCatalog.filter(entry => entry.level === level);
  await page.goto(`${url}&globals=${globals}`);
  await scope.getByRole('radio', { name: `${levelLabel} (${entries.length})`, exact: true }).click();
  await demosReady(scope, entries);
  return { scope, entries };
}
for (const [level, levelLabel] of levels) for (const mode of ['light', 'dark']) {
  test(`${level} / ${mode}: famílias abrem sem erro`, async ({ page }) => {
    test.setTimeout(180000);
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const { scope } = await openLevel(page, `theme:${mode}`, level, levelLabel);
    await expect(scope).not.toContainText('Não foi possível abrir');
    expect(errors).toEqual([]);
  });
  for (const skin of ['refy-site', 'cobalto', 'gradient', 'terracota']) test(`${level} / ${mode} / ${skin}: contraste`, async ({ page }) => {
    test.setTimeout(180000);
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const { scope, entries } = await openLevel(page, `theme:${skin};mode:${mode}`, level, levelLabel);
    await page.addScriptTag({ content: axe });
    for (const entry of entries) {
      const stage = scope.locator(`[data-component="${entry.id}"]`);
      await stage.scrollIntoViewIfNeeded();
      const failures = await stage.evaluate(async el => (await (window as any).axe.run(el, { runOnly: ['color-contrast'] })).violations.map((v: any) => ({ id: v.id, nodes: v.nodes.map((n: any) => ({ target: n.target, summary: n.failureSummary })) })));
      expect.soft(failures, `${entry.id} / ${skin}`).toEqual([]);
    }
    expect(errors).toEqual([]);
  });
  test(`${level} / ${mode}: fontes e largura`, async ({ page }) => {
    test.setTimeout(180000);
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const [font, family] of [['humanist', 'Source Sans 3'], ['plex', 'IBM Plex Sans'], ['studio', 'DM Sans']]) {
      await page.setViewportSize({ width: 1280, height: 720 });
      const { scope, entries } = await openLevel(page, `theme:${mode};skin:gradient;fonts:${font}`, level, levelLabel);
      for (const width of [375, 768, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), { message: `${level}/${font}/${width} overflow` }).toBe(true);
      }
      for (const entry of entries) await expect(scope.locator(`[data-component="${entry.id}"]`)).toHaveCSS('font-family', new RegExp(family));
    }
    expect(errors).toEqual([]);
  });
}

test('geometria alcança avatar, campos, paginação, calendário, cards e timeline nos dois modos', async ({ page }) => {
  const scope = page.getByTestId('playground');
  const selectors = ['[data-component="Avatar"] [class*="avatar"]', '[data-component="Input"] input', '[data-component="Pagination"] button', '[data-component="Calendar"] [role="gridcell"] span', '[data-component="EventTimeline"] [class*="marker"]', '[data-component="WorkspaceSwitcher"] button', '[data-component="Card"] [class*="card"]'];
  for (const mode of ['light', 'dark']) {
    // A matriz abre só com as famílias medidas. Aberta no nível inteiro, os outros exemplos entravam
    // na fila de rede antes do Avatar, o primeiro medido: com a carga do CI, passava de 5 s.
    const families = selectors.map(selector => selector.match(/data-component="(\w+)"/)![1]);
    await page.goto(`${url}&globals=theme:refy-site;mode:${mode}&args=families:${families.join('+')}`);
    // A página abrir é uma espera de ação, como o clique de antes; os 5 s ficam para cada exemplo.
    await scope.getByLabel('Search component').waitFor();
    // Nenhum tema de fábrica zera o raio: o teste zera os tokens e confere que cada peça obedece.
    await page.addStyleTag({ content: '[data-refy-scope] { --radius-xs: 0px; --radius-sm: 0px; --radius-md: 0px; --radius-lg: 0px; --radius-xl: 0px; --radius-default: 0px; --radius-pill: 0px; --radius-full-token: 0px; --radius-lg-token: 0px; --radius-xl-token: 0px; }' });
    await expect(scope.getByTestId('component-demo')).toHaveCount(families.length);
    for (const [index, selector] of selectors.entries()) {
      await expect(scope.locator(`[data-component="${families[index]}"] [data-demo-ready]`).first(), families[index]).toBeAttached();
      await expect(scope.locator(selector).first(), families[index]).toHaveCSS('border-top-left-radius', '0px');
    }
  }
});

for (const mode of ['light']) test(`${mode}: opções abertas têm contraste e selecionam pelo teclado`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${url}&globals=theme:${mode};fonts:studio`);
  await page.addScriptTag({ content: axe });
  const scope = page.getByTestId('playground');
  for (const id of ['Combobox', 'Multiselect']) {
    const stage = scope.locator(`[data-component="${id}"]`);
    const input = stage.getByRole('combobox');
    await input.click();
    const list = scope.getByRole('listbox').filter({ visible: true });
    await expect(list).toBeVisible();
    await expect(list).toHaveCSS('font-family', /DM Sans/);
    const failures = await list.evaluate(async el => (await (window as any).axe.run(el, { runOnly: ['color-contrast'] })).violations.map((v: any) => ({ id: v.id, nodes: v.nodes.map((n: any) => n.failureSummary) })));
    expect(failures).toEqual([]);
    await input.press('ArrowDown'); await input.press('Enter'); await input.press('Escape');
    await expect(list).not.toBeVisible();
  }
});

test('todas as famílias juntas mantêm rótulos e referências acessíveis sem IDs duplicados', async ({ page }) => {
  await page.goto(url);
  const scope = page.getByTestId('playground');
  await scope.getByRole('radio', { name: `All (${componentCatalog.length})`, exact: true }).click();
  await demosReady(scope, componentCatalog);
  await page.addScriptTag({ content: axe });
  const failures = await scope.evaluate(async el => (await (window as any).axe.run(el, { runOnly: ['label', 'duplicate-id-aria'] })).violations.map((v: any) => ({ id: v.id, nodes: v.nodes.map((n: any) => ({ target: n.target, html: n.html, failure: n.failureSummary })) })));
  expect(failures).toEqual([]);
});

// A11Y-11 (refy-design#21): todas as regras WCAG 2.0, 2.1 e 2.2 nível A e AA do axe, em todas as
// famílias e em todos os temas, inclusive o Vidro. Nenhuma regra desligada.
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'];
// light e dark sozinhos já são o refy-site: dez combinações distintas.
for (const [skin, mode] of ['refy-site', 'cobalto', 'gradient', 'terracota', 'vidro'].flatMap(skin => [[skin, 'light'], [skin, 'dark']])) test(`axe WCAG A/AA em todas as famílias: ${skin} / ${mode}`, async ({ page }) => {
  test.setTimeout(180000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${url}&globals=theme:${skin};mode:${mode}`);
  const scope = page.getByTestId('playground');
  await scope.getByRole('radio', { name: `All (${componentCatalog.length})`, exact: true }).click();
  await demosReady(scope, componentCatalog);
  await page.addScriptTag({ content: axe });
  const failures = await scope.evaluate(async (el, tags) => (await (window as any).axe.run(el, { runOnly: { type: 'tag', values: tags } })).violations.flatMap((v: any) => v.nodes.map((n: any) => `${v.id} · ${document.querySelector(n.target[0])?.closest('[data-component]')?.getAttribute('data-component') ?? '?'} · ${n.html.slice(0, 120)}`)), WCAG_TAGS);
  expect(failures).toEqual([]);
});

test('atalhos de um exemplo não abrem os diálogos dos outros exemplos da galeria', async ({ page }) => {
  await page.goto(url);
  const scope = page.getByTestId('playground');
  await scope.getByRole('radio', { name: `Organisms (${componentCatalog.filter(item => item.level === 'Organismos').length})`, exact: true }).click();
  await demosReady(scope, componentCatalog.filter(item => item.level === 'Organismos'));
  for (const id of ['Command', 'Topbar', 'AppShell']) {
    await scope.locator(`[data-component="${id}"]`).getByRole('button', { name: id === 'Command' ? 'Open palette' : /Search/ }).first().press('Control+k');
    await expect(scope.getByRole('dialog')).toHaveCount(1);
    await expect(scope.getByRole('dialog').getByRole('combobox')).toBeFocused();
    await expect(scope.getByRole('tooltip')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(scope.getByRole('dialog')).toHaveCount(0);
  }
});
