import type { ReactNode } from "react";
import { CodeBlock } from "../../index";
import styles from "./RefySitePage.module.css";
import { htmlLang, localeNames, localePath } from "./i18n";
import { badgeSnippet, badgeSvg } from "./builtWithBadge";
import type { BadgeScheme } from "./builtWithBadge";
import type { Locale } from "./i18n";
import type { DocBody } from "./docsMeta";
import { auditCriteria, auditReports, badgePath, reportJsonPath, showcaseEntries } from "./conformanceData";
import type { AuditReport } from "./conformanceData";

// Auditoria de conformidade (viniciuscoimbra/refy-design#23) e a página de quem usa o Refy. Os
// números (pesos, limiares, amostras, letras) vêm de tools/refy-agent/audit-criteria.json, o mesmo
// arquivo que o refy_audit lê; aqui fica só o texto em cada idioma.

const repo = "https://github.com/viniciuscoimbra/refy-design";
const SITE = "https://refy.design";
type L3 = Record<Locale, string>;
const l = (pt: string, en: string, es: string): L3 => ({ pt, en, es });
const criterion = (id: string) => auditCriteria.criteria.find((c) => c.id === id)!;
const auditHref = "/docs/auditoria-de-conformidade";
export const reportHref = (locale: Locale, id: string) => `${localePath(locale, auditHref)}#${id}`;
const formatDate = (locale: Locale, date: string) => new Intl.DateTimeFormat(htmlLang[locale], { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));

const criterionNames: Record<string, L3> = {
  tokens: l("Uso de tokens", "Token use", "Uso de tokens"),
  families: l("Famílias do Refy contra controles crus", "Refy families versus raw controls", "Familias de Refy frente a controles crudos"),
  accessibility: l("Acessibilidade", "Accessibility", "Accesibilidad"),
};
const criterionMethods: Record<string, L3> = {
  tokens: l(
    "Conta as declarações de cor, fonte, raio e sombra nas folhas de estilo, nos blocos <style> e nos atributos style lidos (na pasta, os arquivos .css e os valores de texto nos objetos style do JSX). É conforme o valor que usa um token do Refy (de fundação ou publicado no tokens.css do pacote, como <code>--chart-primary</code> e <code>--shadow-2</code>), uma variável própria que só aponta para tokens do Refy ou um valor neutro. Background, border e outline só contam quando trazem cor ou var(). Definição de variável e @font-face não são uso.",
    "Counts the color, font, radius and shadow declarations in the stylesheets, <style> blocks and style attributes that were read (in a folder, the .css files and the string values in JSX style objects). A value conforms when it uses a Refy token (a foundation token or one published in the package tokens.css, such as --chart-primary and --shadow-2), a custom property that only points to Refy tokens, or a neutral value. Background, border and outline count only when they carry a color or var(). Custom property definitions and @font-face are not usage.",
    "Cuenta las declaraciones de color, fuente, radio y sombra en las hojas de estilo, los bloques <style> y los atributos style leídos (en una carpeta, los archivos .css y los valores de texto en los objetos style del JSX). Es conforme el valor que usa un token de Refy (de fundación o publicado en el tokens.css del paquete, como --chart-primary y --shadow-2), una variable propia que solo apunta a tokens de Refy o un valor neutro. Background, border y outline solo cuentan cuando llevan color o var(). La definición de variables y @font-face no son uso.",
  ),
  families: l(
    "Só na pasta. Conta os elementos JSX de componentes importados de @refy-design/web contra os <button>, <input>, <select> e <textarea> crus. Conformes são os elementos do Refy, sobre a soma dos dois.",
    "Folder only. Counts JSX elements of components imported from @refy-design/web against raw <button>, <input>, <select> and <textarea>. The Refy elements conform, out of the sum of both.",
    "Solo en la carpeta. Cuenta los elementos JSX de componentes importados de @refy-design/web frente a los <button>, <input>, <select> y <textarea> crudos. Son conformes los elementos de Refy, sobre la suma de los dos.",
  ),
  accessibility: l(
    "Checagens no HTML, cada uma com conformes sobre os casos em que se aplica: idioma da página, título, texto alternativo nas imagens, nome nos campos, nos botões e nos links, zoom liberado e id sem repetição. O critério é a média das checagens que se aplicam. A amostra mínima é o número de checagens que precisam se aplicar.",
    "Checks on the HTML, each scored as passing cases out of the cases it applies to: page language, title, alternative text on images, names on fields, buttons and links, zoom allowed and no repeated id. The criterion is the mean of the checks that apply. The minimum sample is how many checks must apply.",
    "Comprobaciones en el HTML, cada una con los casos conformes sobre los casos en que aplica: idioma de la página, título, texto alternativo en las imágenes, nombre en los campos, los botones y los enlaces, zoom permitido e id sin repetir. El criterio es la media de las comprobaciones que aplican. La muestra mínima es el número de comprobaciones que deben aplicar.",
  ),
};
const checkNames: Record<string, L3> = {
  lang: l("Idioma da página", "Page language", "Idioma de la página"),
  title: l("Título da página", "Page title", "Título de la página"),
  "image-alt": l("Texto alternativo nas imagens", "Alternative text on images", "Texto alternativo en las imágenes"),
  "field-name": l("Nome nos campos", "Names on fields", "Nombre en los campos"),
  "button-name": l("Nome nos botões", "Names on buttons", "Nombre en los botones"),
  "link-name": l("Nome nos links", "Names on links", "Nombre en los enlaces"),
  zoom: l("Zoom liberado", "Zoom allowed", "Zoom permitido"),
  "unique-id": l("id sem repetição", "No repeated id", "id sin repetir"),
  contrast: l("Contraste", "Contrast", "Contraste"),
};
const readings: Record<string, L3> = {
  "served-html": l("HTML servido e folhas de estilo", "Served HTML and stylesheets", "HTML servido y hojas de estilo"),
  "source-files": l("Arquivos do projeto", "Project files", "Archivos del proyecto"),
};
const notMeasured = l("não medido", "not measured", "no medido");
const noCases = l("nenhum caso no HTML lido", "no cases in the HTML read", "ningún caso en el HTML leído");
const sampleUnits: Record<string, L3> = {
  tokens: l("declarações", "declarations", "declaraciones"),
  families: l("elementos", "elements", "elementos"),
  accessibility: l("checagens", "checks", "comprobaciones"),
};
// O motivo no JSON vem em inglês; aqui fica a versão de cada idioma dos motivos fixos.
const reasons: Record<string, L3> = {
  families: l(
    "Pela URL não dá para medir: no HTML publicado um componente do Refy e um controle cru são iguais.",
    "Not measured from a URL: in published HTML a Refy component and a raw control look the same.",
    "Desde una URL no se puede medir: en el HTML publicado un componente de Refy y un control crudo son iguales.",
  ),
  contrast: l(
    "Contraste não é medido: sem navegador não dá para saber a cor final de cada texto.",
    "Contrast is not measured: without a browser there is no way to know the final color of each text.",
    "El contraste no se mide: sin navegador no se puede saber el color final de cada texto.",
  ),
};

function Table({ label, head, rows }: { label: string; head: string[]; rows: ReactNode[][] }) {
  return (
    <div className={`${styles.compareTable} ${styles.foundationTable} ${styles.auditTable}`} role="region" aria-label={label} tabIndex={0}>
      <table>
        <thead><tr>{head.map((cell) => <th key={cell} scope="col">{cell}</th>)}</tr></thead>
        <tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => (j === 0 ? <th key={j} scope="row">{cell}</th> : <td key={j}>{cell}</td>))}</tr>)}</tbody>
      </table>
    </div>
  );
}

/** Texto do selo e trechos para colar, do relatório guardado. */
function badgeText(locale: Locale, id: string, report: AuditReport) {
  const grade = report.grade!;
  const alt = {
    pt: `Auditoria de conformidade do Refy: nota ${grade.letter}, ${grade.coverage.measured} de ${grade.coverage.total} critérios medidos, ${formatDate(locale, report.date)}, auditado com Refy ${report.measuredWith.version}`,
    en: `Refy conformance audit: grade ${grade.letter}, ${grade.coverage.measured} of ${grade.coverage.total} criteria measured, ${formatDate(locale, report.date)}, audited with Refy ${report.measuredWith.version}`,
    es: `Auditoría de conformidad de Refy: nota ${grade.letter}, ${grade.coverage.measured} de ${grade.coverage.total} criterios medidos, ${formatDate(locale, report.date)}, auditado con Refy ${report.measuredWith.version}`,
  }[locale];
  const src = SITE + badgePath(id), href = SITE + reportHref(locale, id);
  return {
    alt,
    markdown: `[![${alt}](${src})](${href})`,
    html: `<a href="${href}"><img src="${src}" alt="${alt}" height="20"></a>`,
  };
}

function ReportSection({ locale, id, report }: { locale: Locale; id: string; report: AuditReport }) {
  const t = {
    pt: { address: "Endereço", date: "Data", with: "Medido com", method: "Método", reading: "O que foi lido", criterion: "Critério", result: "Resultado", count: "Conformes / total", meets: "Nota para atender", yes: "atende", no: "não atende", check: "Checagem", grade: "Nota", none: "Sem nota", json: "Relatório completo em JSON", redo: "Para medir de novo", hashes: "SHA-256 do que foi lido", version: "versão", of100: "de 100", measuredOf: (m: number, t: number) => `${m} de ${t} critérios medidos`, applied: (m: number, t: number) => `${m} de ${t} checagens se aplicaram` },
    en: { address: "Address", date: "Date", with: "Measured with", method: "Method", reading: "What was read", criterion: "Criterion", result: "Result", count: "Passing / total", meets: "Pass mark", yes: "passes", no: "does not pass", check: "Check", grade: "Grade", none: "No grade", json: "Full report as JSON", redo: "Run it again", hashes: "SHA-256 of what was read", version: "version", of100: "out of 100", measuredOf: (m: number, t: number) => `${m} of ${t} criteria measured`, applied: (m: number, t: number) => `${m} of ${t} checks applied` },
    es: { address: "Dirección", date: "Fecha", with: "Medido con", method: "Método", reading: "Qué se leyó", criterion: "Criterio", result: "Resultado", count: "Conformes / total", meets: "Nota para cumplir", yes: "cumple", no: "no cumple", check: "Comprobación", grade: "Nota", none: "Sin nota", json: "Informe completo en JSON", redo: "Para medir de nuevo", hashes: "SHA-256 de lo que se leyó", version: "versión", of100: "de 100", measuredOf: (m: number, t: number) => `${m} de ${t} criterios medidos`, applied: (m: number, t: number) => `${m} de ${t} comprobaciones aplicaron` },
  }[locale];
  const host = (url?: string) => (url ? new URL(url).hostname.replace(/^www\./, "") : "");
  const name = showcaseEntries.find((entry) => host(entry.url) === host(report.target.url))?.name ?? report.target.url ?? id;
  const grade = report.grade;
  const number = (value: number) => value.toLocaleString(htmlLang[locale]);
  const percent = (score?: number) => (score === undefined ? notMeasured[locale] : `${number(score)}%`);
  const checks = report.criteria.accessibility?.checks ?? {};
  return (
    <section id={id}>
      <h3>{name}: {grade ? `${t.grade} ${grade.letter}, ${number(grade.score)} ${t.of100}, ${t.measuredOf(grade.coverage.measured, grade.coverage.total)}` : t.none}</h3>
      {grade && <p><img className={styles.auditBadge} src={badgePath(id)} alt={badgeText(locale, id, report).alt} height={20} /></p>}
      <ul className={styles.projectList}>
        <li>{t.address}: <a href={report.target.url}>{report.target.url}</a></li>
        <li>{t.date}: <time dateTime={report.date}>{formatDate(locale, report.date)}</time></li>
        <li>{t.with}: <code>{report.measuredWith.package}@{report.measuredWith.version}</code> · {t.method} {t.version} {report.methodVersion}</li>
        <li>{t.reading}: {readings[report.target.reading]?.[locale] ?? report.target.reading}</li>
      </ul>
      <Table label={`${name}: ${t.criterion}`} head={[t.criterion, t.result, t.count, t.meets]} rows={(["tokens", "families", "accessibility"] as const).map((key) => {
        const c = report.criteria[key];
        // Acessibilidade soma os casos conformes de todas as checagens; o motivo de um critério sem
        // medida vai para a linha abaixo da tabela, não para a coluna de números.
        const okTotal = Object.values(checks).reduce((sum, value) => sum + (value.ok ?? 0), 0);
        const applicableTotal = Object.values(checks).reduce((sum, value) => sum + (value.applicable ?? 0), 0);
        const count = key === "accessibility" && c.measured ? `${number(okTotal)} / ${number(applicableTotal)}` : c.total !== undefined ? `${number(c.conforming ?? 0)} / ${number(c.total)}` : notMeasured[locale];
        const meets = c.measured && c.meets !== undefined && c.threshold !== undefined ? `${c.meets ? t.yes : t.no} (${c.threshold}%)` : notMeasured[locale];
        return [criterionNames[key][locale], c.measured ? percent(c.score) : notMeasured[locale], count, meets];
      })} />
      {(["tokens", "families", "accessibility"] as const).filter((key) => !report.criteria[key].measured && reasons[key]).map((key) => <p key={key}>{criterionNames[key][locale]}: {reasons[key][locale]}</p>)}
      <p>{t.applied(Object.values(checks).filter((value) => value.applicable).length, Object.keys(checks).length)}.</p>
      <Table label={`${name}: ${t.check}`} head={[t.check, t.count]} rows={[
        ...Object.entries(checks).map(([key, value]) => [checkNames[key]?.[locale] ?? key, value.applicable ? `${value.ok} / ${value.applicable}` : noCases[locale]]),
        ...(report.criteria.accessibility?.notMeasured ?? []).map((key) => [checkNames[key]?.[locale] ?? key, notMeasured[locale]]),
      ]} />
      {(report.criteria.accessibility?.notMeasured ?? []).includes("contrast") && <p>{reasons.contrast[locale]}</p>}
      <p><a href={reportJsonPath(id)}>{t.json}</a> · {t.hashes}: HTML <code>{report.sources.html.sha256.slice(0, 16)}…</code>, {report.sources.stylesheets.length} CSS.</p>
      {grade && id !== "refy-design" && (<>
        <CodeBlock label="README.md" language="markdown" wrap code={badgeText(locale, id, report).markdown} />
        <CodeBlock label="HTML" language="html" wrap code={badgeText(locale, id, report).html} />
      </>)}
      <CodeBlock label={t.redo} language="bash" wrap code={report.reproduce} />
    </section>
  );
}

export function conformancePage(locale: Locale): DocBody {
  const tokens = criterion("tokens"), families = criterion("families"), a11y = criterion("accessibility");
  const grades = auditCriteria.grades;
  const contract = Math.round(auditCriteria.contract.minDefinedShare * 100);
  // O exemplo é sempre o selo do próprio refy.design; os outros relatórios trazem os trechos na seção deles.
  const example = auditReports.find((entry) => entry.id === "refy-design" && entry.report.grade);
  const neutral = [...(tokens.neutral ?? []), ...(tokens.neutralRadius ?? []).map((v) => `${v} (raio)`)];
  const text = {
    pt: {
      s: [["o-que-mede", "O que a nota mede"], ["criterios", "Critérios"], ["sem-nota", "Quando não há nota"], ["rodar", "Como rodar"], ["selo", "Selo"], ["conferir", "Como conferir uma nota"], ["relatorios", "Relatórios publicados"]] as Array<[string, string]>,
      what: <>A auditoria confere se um site ou projeto segue o Refy: se cor, fonte, raio e sombra vêm do tema, se as telas usam as famílias do Refy no lugar de controles crus e se o HTML passa em checagens básicas de acessibilidade. Ela mede conformidade e não julga se o design é bonito. Tudo o que entra na conta está nesta página e no arquivo <code>audit-criteria.json</code>, que é o que a ferramenta lê.</>,
      terms: <>Tokens de fundação são as variáveis CSS do tema do Refy (<code>--ink-1</code>, <code>--radius-md</code>, <code>--surface</code> e as outras), e o site que define pelo menos {contract}% delas tem o contrato de tokens. Famílias são os componentes do pacote, como Button e Input. Controle cru é um <code>&lt;button&gt;</code> ou <code>&lt;input&gt;</code> escrito direto no HTML.</>,
      head: ["Critério", "Peso", "Nota para atender", "Amostra mínima"],
      meetsNote: "Um critério abaixo da nota para atender não muda a conta da nota: o relatório só diz se ele atende ou não.",
      grade: <>A nota é a média ponderada dos critérios medidos, de 0 a 100, e vira letra: {grades.slice(0, -1).map((g) => `${g.letter} a partir de ${g.min}`).join(", ")} e {grades[grades.length - 1].letter} abaixo disso. Contam como conformes, sem token: {neutral.map((v, i) => <span key={v}>{i ? ", " : ""}<code>{v}</code></span>)}. Versão do método: {auditCriteria.methodVersion}.</>,
      none: [
        <>Sem o contrato de tokens do Refy não há nota. O CSS lido precisa definir pelo menos {contract}% dos tokens de fundação do Refy; na pasta, a dependência de <code>@refy-design/web</code> também vale. Nome parecido não basta: um site com shadcn/ui usa <code>--primary</code> e <code>--radius-md</code> e não define o resto.</>,
        <>Uso de tokens e acessibilidade precisam ser medidos. Famílias entram quando dá para medir. A média usa só os critérios medidos: o peso de quem ficou de fora é dividido entre os outros, e a fração ao lado da nota (como 2/3) mostra isso.</>,
        <>Critério com amostra abaixo do mínimo sai como não medido, nunca como 100%. É o caso de um app que só monta no navegador: o HTML servido vem vazio. Pela URL, o que o JavaScript monta depois do carregamento também fica fora, como botões que só aparecem no navegador.</>,
        <>Pela URL, o critério de famílias fica sem medida: no HTML publicado um botão do Refy e um botão cru são iguais. Na pasta do projeto ele é medido.</>,
      ],
      run: <>Para agentes de IA, a ferramenta é <code>refy_audit</code>, no servidor MCP local e no remoto. O remoto só lê URL. Pela URL, a leitura é sempre o HTML servido e as folhas de estilo dele, no computador e no servidor, para os dois darem a mesma nota. Na pasta, a leitura é dos arquivos do projeto.</>,
      folderRead: <>Na pasta ficam fora <code>node_modules</code>, pastas de build (<code>dist</code>, <code>build</code>, <code>out</code>, <code>_site</code>), pastas ocultas como <code>.next</code>, código de terceiros (<code>vendor</code>, <code>.min.css</code> e folha minificada sem tokens do Refy) e página com <code>&lt;meta name="generator"&gt;</code>. Site gerado e versionado no repositório, como o do GitHub Pages em <code>docs/</code>, repete o mesmo CSS em cada página: folha ou bloco <code>&lt;style&gt;</code> igual conta uma vez, e a mesma regra repetida em blocos de páginas diferentes também. Para deixar mais coisa de fora, use <code>refy audit . --exclude caminho</code> ou o campo <code>exclude</code> do <code>refy-agent.config.json</code>; <code>--include-generated</code> lê também páginas geradas e folhas minificadas. O relatório lista o que ficou de fora, com o motivo, e o que se repetiu.</>,
      seal: <>O selo existe só para relatório guardado no repositório do Refy. Para pedir o seu, abra uma <a href={`${repo}/issues`}>issue</a> com o endereço público: o projeto mede a página de novo e guarda o relatório. Relatório enviado por terceiro não vale como prova, e a auditoria de pasta não gera selo, porque ninguém de fora consegue medir de novo uma pasta privada. O selo mostra a nota, quantos critérios entraram, a data e a versão do Refy que mediu, e leva ao relatório.</>,
      sealExample: "Selo do próprio refy.design, com os trechos para colar:",
      check: <>Cada relatório traz a data, a versão do Refy que mediu, a versão do método, as contagens e o SHA-256 do HTML e de cada folha de estilo lida. Para conferir, rode o comando do relatório. Se as contagens mudarem, os hashes mostram se a página mudou desde a medição. O relatório e o selo são arquivos do repositório, e o histórico do git mostra quem guardou e quando.</>,
      cli: "Terminal",
      empty: "Nenhum relatório publicado.",
    },
    en: {
      s: [["o-que-mede", "What the grade measures"], ["criterios", "Criteria"], ["sem-nota", "When there is no grade"], ["rodar", "How to run it"], ["selo", "Badge"], ["conferir", "How to check a grade"], ["relatorios", "Published reports"]] as Array<[string, string]>,
      what: <>The audit checks whether a site or project follows Refy: whether color, font, radius and shadow come from the theme, whether screens use Refy families instead of raw controls, and whether the HTML passes basic accessibility checks. It measures conformance and does not judge whether the design looks good. Everything that counts is on this page and in <code>audit-criteria.json</code>, the file the tool reads.</>,
      terms: <>Foundation tokens are the CSS variables of the Refy theme (<code>--ink-1</code>, <code>--radius-md</code>, <code>--surface</code> and the others), and a site that defines at least {contract}% of them has the token contract. Families are the components in the package, such as Button and Input. A raw control is a <code>&lt;button&gt;</code> or <code>&lt;input&gt;</code> written straight into the HTML.</>,
      head: ["Criterion", "Weight", "Pass mark", "Minimum sample"],
      meetsNote: "A criterion below its pass mark does not change how the grade is computed: the report only says whether it passes.",
      grade: <>The grade is the weighted mean of the measured criteria, from 0 to 100, and becomes a letter: {grades.slice(0, -1).map((g) => `${g.letter} from ${g.min}`).join(", ")} and {grades[grades.length - 1].letter} below that. These conform without a token: {neutral.map((v, i) => <span key={v}>{i ? ", " : ""}<code>{v.replace("(raio)", "(radius)")}</code></span>)}. Method version: {auditCriteria.methodVersion}.</>,
      none: [
        <>Without the Refy token contract there is no grade. The CSS that was read must define at least {contract}% of the Refy foundation tokens; in a folder, a dependency on <code>@refy-design/web</code> also counts. A similar name is not enough: a site with shadcn/ui uses <code>--primary</code> and <code>--radius-md</code> and does not define the rest.</>,
        <>Token use and accessibility must be measured. Families count when they can be measured. The mean uses only the measured criteria: the weight of a criterion left out is shared among the others, and the fraction next to the grade (such as 2/3) shows that.</>,
        <>A criterion below its minimum sample is reported as not measured, never as 100%. That is the case for an app that only renders in the browser: the served HTML is empty. From a URL, whatever JavaScript builds after loading is also left out, such as buttons that only appear in the browser.</>,
        <>From a URL, the families criterion is not measured: in published HTML a Refy button and a raw button look the same. In the project folder it is measured.</>,
      ],
      run: <>For agents, the tool is <code>refy_audit</code>, on the local and the remote MCP server. The remote one only reads URLs. From a URL, it always reads the served HTML and its stylesheets, on the computer and on the server, so both give the same grade. In a folder, it reads the project files.</>,
      folderRead: <>A folder audit leaves out <code>node_modules</code>, build folders (<code>dist</code>, <code>build</code>, <code>out</code>, <code>_site</code>), hidden folders such as <code>.next</code>, third-party code (<code>vendor</code>, <code>.min.css</code> and minified stylesheets without Refy tokens) and pages with <code>&lt;meta name="generator"&gt;</code>. A generated site committed to the repository, such as GitHub Pages in <code>docs/</code>, repeats the same CSS on every page: an identical stylesheet or <code>&lt;style&gt;</code> block counts once, and so does the same rule repeated in blocks of different pages. To leave more out, use <code>refy audit . --exclude path</code> or the <code>exclude</code> field of <code>refy-agent.config.json</code>; <code>--include-generated</code> also reads generated pages and minified stylesheets. The report lists what was left out, with the reason, and what repeated.</>,
      seal: <>The badge exists only for a report stored in the Refy repository. To ask for yours, open an <a href={`${repo}/issues`}>issue</a> with the public address: the project measures the page again and stores the report. A report sent by someone else is not proof, and a folder audit does not produce a badge, because nobody outside can measure a private folder again. The badge shows the grade, how many criteria were used, the date and the Refy version that measured it, and links to the report.</>,
      sealExample: "Badge of refy.design itself, with the snippets to paste:",
      check: <>Every report carries the date, the Refy version that measured it, the method version, the counts and the SHA-256 of the HTML and of each stylesheet that was read. To check it, run the command in the report. If the counts change, the hashes show whether the page changed since the measurement. The report and the badge are files in the repository, and the git history shows who stored them and when.</>,
      cli: "Terminal",
      empty: "No published reports.",
    },
    es: {
      s: [["o-que-mede", "Qué mide la nota"], ["criterios", "Criterios"], ["sem-nota", "Cuándo no hay nota"], ["rodar", "Cómo ejecutarla"], ["selo", "Sello"], ["conferir", "Cómo comprobar una nota"], ["relatorios", "Informes publicados"]] as Array<[string, string]>,
      what: <>La auditoría comprueba si un sitio o proyecto sigue Refy: si color, fuente, radio y sombra vienen del tema, si las pantallas usan las familias de Refy en lugar de controles crudos y si el HTML pasa comprobaciones básicas de accesibilidad. Mide conformidad y no juzga si el diseño es bonito. Todo lo que entra en la cuenta está en esta página y en <code>audit-criteria.json</code>, el archivo que lee la herramienta.</>,
      terms: <>Los tokens de fundación son las variables CSS del tema de Refy (<code>--ink-1</code>, <code>--radius-md</code>, <code>--surface</code> y las demás), y el sitio que define al menos el {contract}% tiene el contrato de tokens. Las familias son los componentes del paquete, como Button e Input. Un control crudo es un <code>&lt;button&gt;</code> o <code>&lt;input&gt;</code> escrito directo en el HTML.</>,
      head: ["Criterio", "Peso", "Nota para cumplir", "Muestra mínima"],
      meetsNote: "Un criterio por debajo de la nota para cumplir no cambia la cuenta de la nota: el informe solo dice si cumple o no.",
      grade: <>La nota es la media ponderada de los criterios medidos, de 0 a 100, y se convierte en letra: {grades.slice(0, -1).map((g) => `${g.letter} desde ${g.min}`).join(", ")} y {grades[grades.length - 1].letter} por debajo. Cuentan como conformes sin token: {neutral.map((v, i) => <span key={v}>{i ? ", " : ""}<code>{v.replace("(raio)", "(radio)")}</code></span>)}. Versión del método: {auditCriteria.methodVersion}.</>,
      none: [
        <>Sin el contrato de tokens de Refy no hay nota. El CSS leído debe definir al menos el {contract}% de los tokens de fundación de Refy; en una carpeta, la dependencia de <code>@refy-design/web</code> también cuenta. Un nombre parecido no basta: un sitio con shadcn/ui usa <code>--primary</code> y <code>--radius-md</code> y no define el resto.</>,
        <>El uso de tokens y la accesibilidad deben medirse. Las familias entran cuando se pueden medir. La media usa solo los criterios medidos: el peso del que quedó fuera se reparte entre los demás, y la fracción junto a la nota (como 2/3) lo indica.</>,
        <>Un criterio con muestra por debajo del mínimo sale como no medido, nunca como 100%. Es el caso de una app que solo se arma en el navegador: el HTML servido llega vacío. Desde una URL, lo que el JavaScript arma después de cargar también queda fuera, como botones que solo aparecen en el navegador.</>,
        <>Desde una URL, el criterio de familias queda sin medir: en el HTML publicado un botón de Refy y un botón crudo son iguales. En la carpeta del proyecto sí se mide.</>,
      ],
      run: <>Para agentes de IA, la herramienta es <code>refy_audit</code>, en el servidor MCP local y en el remoto. El remoto solo lee URL. Desde una URL, la lectura es siempre el HTML servido y sus hojas de estilo, en la computadora y en el servidor, para que los dos den la misma nota. En una carpeta, la lectura es de los archivos del proyecto.</>,
      folderRead: <>En una carpeta quedan fuera <code>node_modules</code>, carpetas de build (<code>dist</code>, <code>build</code>, <code>out</code>, <code>_site</code>), carpetas ocultas como <code>.next</code>, código de terceros (<code>vendor</code>, <code>.min.css</code> y hoja minificada sin tokens de Refy) y páginas con <code>&lt;meta name="generator"&gt;</code>. Un sitio generado y versionado en el repositorio, como el de GitHub Pages en <code>docs/</code>, repite el mismo CSS en cada página: una hoja o un bloque <code>&lt;style&gt;</code> igual cuenta una vez, y la misma regla repetida en bloques de páginas distintas también. Para dejar fuera más cosas, use <code>refy audit . --exclude ruta</code> o el campo <code>exclude</code> de <code>refy-agent.config.json</code>; <code>--include-generated</code> lee también páginas generadas y hojas minificadas. El informe lista lo que quedó fuera, con el motivo, y lo que se repitió.</>,
      seal: <>El sello existe solo para un informe guardado en el repositorio de Refy. Para pedir el tuyo, abre una <a href={`${repo}/issues`}>issue</a> con la dirección pública: el proyecto mide la página de nuevo y guarda el informe. Un informe enviado por terceros no vale como prueba, y la auditoría de carpeta no genera sello, porque nadie de afuera puede medir de nuevo una carpeta privada. El sello muestra la nota, cuántos criterios entraron, la fecha y la versión de Refy que midió, y lleva al informe.</>,
      sealExample: "Sello del propio refy.design, con los fragmentos para pegar:",
      check: <>Cada informe trae la fecha, la versión de Refy que midió, la versión del método, los conteos y el SHA-256 del HTML y de cada hoja de estilo leída. Para comprobarlo, ejecuta el comando del informe. Si los conteos cambian, los hashes muestran si la página cambió desde la medición. El informe y el sello son archivos del repositorio, y el historial de git muestra quién los guardó y cuándo.</>,
      cli: "Terminal",
      empty: "Ningún informe publicado.",
    },
  }[locale];
  const rows = [tokens, families, a11y].map((c) => [criterionNames[c.id][locale], String(c.weight), `${c.threshold}%`, `${c.minSample} ${sampleUnits[c.id][locale]}`]);
  const snippets = example && badgeText(locale, example.id, example.report);
  return {
    sections: text.s,
    body: (<>
      <section id="o-que-mede"><h2>{text.s[0][1]}</h2><p>{text.what}</p><p>{text.terms}</p></section>
      <section id="criterios"><h2>{text.s[1][1]}</h2><Table label={text.s[1][1]} head={text.head} rows={rows} /><p>{text.meetsNote}</p>
        <dl>{[tokens, families, a11y].map((c) => <div key={c.id}><dt><strong>{criterionNames[c.id][locale]}</strong></dt><dd>{criterionMethods[c.id][locale]}</dd></div>)}</dl>
        <p>{text.grade}</p></section>
      <section id="sem-nota"><h2>{text.s[2][1]}</h2><ul className={styles.projectList}>{text.none.map((item, i) => <li key={i}>{item}</li>)}</ul></section>
      <section id="rodar"><h2>{text.s[3][1]}</h2>
        <CodeBlock label={text.cli} language="bash" code={"npx -p @refy-design/web refy audit https://example.com\nnpx -p @refy-design/web refy audit src"} />
        <p>{text.run}</p>
          <p>{text.folderRead}</p>
      </section>
      <section id="selo"><h2>{text.s[4][1]}</h2><p>{text.seal}</p>
        {example && snippets && (<>
          <p>{text.sealExample}</p>
          <p><a href={reportHref(locale, example.id)}><img className={styles.auditBadge} src={badgePath(example.id)} alt={snippets.alt} height={20} /></a></p>
          <CodeBlock label="README.md" language="markdown" wrap code={snippets.markdown} />
          <CodeBlock label="HTML" language="html" wrap code={snippets.html} />
        </>)}
      </section>
      <section id="conferir"><h2>{text.s[5][1]}</h2><p>{text.check}</p></section>
      <section id="relatorios"><h2>{text.s[6][1]}</h2>
        {auditReports.length ? auditReports.map(({ id, report }) => <ReportSection key={id} locale={locale} id={id} report={report} />) : <p>{text.empty}</p>}
      </section>
    </>),
  };
}

const issueHref = (locale: Locale) => {
  const body = {
    pt: "Endereço do site:\n\nO selo ou um link para o refy.design já está no HTML da página.",
    en: "Site address:\n\nThe badge or a link to refy.design is already in the page HTML.",
    es: "Dirección del sitio:\n\nEl sello o un enlace a refy.design ya está en el HTML de la página.",
  }[locale];
  return `${repo}/issues/new?title=${encodeURIComponent("Feito com Refy: ")}&body=${encodeURIComponent(body)}`;
};
const schemes: BadgeScheme[] = ["light", "dark"];

export function builtWithPage(locale: Locale): DocBody {
  const text = {
    pt: { s: [["lista", "Quem usa"], ["selo", "Selo para o rodapé"], ["adicionar", "Como entrar na lista"], ["licenca", "Licença e crédito"]] as Array<[string, string]>,
      license: <>O Refy é distribuído sob a <a href={`${repo}/blob/main/LICENSE`}>licença Apache 2.0</a>, que não exige crédito em site. O selo Feito com Refy é um pedido, não uma obrigação. Quem põe no site o selo, ou um link para o refy.design, entra na lista desta página, conferida a cada publicação do refy.design.</>,
      empty: "Nenhum site na lista ainda.", scheme: { light: "claro", dark: "escuro" }, copy: "Copiar o selo", copied: "Copiado",
      seal: <>O selo é opcional. Ele é HTML com o SVG dentro, então não carrega nada do refy.design, não faz chamada de rede e não rastreia quem visita o site. Cole no rodapé a versão que combina com o fundo.</>, others: "Selo em inglês e em espanhol",
      add: <>Coloque o selo, ou um link para o refy.design, no HTML do site e abra uma issue com o endereço. O botão abaixo já preenche o título, que começa com "Feito com Refy:". A cada publicação do refy.design, um script lê o HTML que o servidor do site entrega, confere o link e põe o site na lista com o nome e a descrição da própria página. Se o link sair, o site sai da lista na conferência seguinte. O script se apresenta como <code>refy-showcase/1.0</code> e respeita o robots.txt.</>,
      button: "Adicionar meu site" },
    en: { s: [["lista", "Who uses it"], ["selo", "Footer badge"], ["adicionar", "How to get listed"], ["licenca", "License and credit"]] as Array<[string, string]>,
      license: <>Refy is released under the <a href={`${repo}/blob/main/LICENSE`}>Apache 2.0 license</a>, which does not require credit on a site. The Made with Refy badge is a request, not an obligation. A site that carries the badge, or a link to refy.design, goes on the list on this page, checked each time refy.design is published.</>,
      empty: "No sites listed yet.", scheme: { light: "light", dark: "dark" }, copy: "Copy the badge", copied: "Copied",
      seal: <>The badge is optional. It is HTML with the SVG inside, so it loads nothing from refy.design, makes no network request and does not track visitors. Paste the version that suits your background into the footer.</>, others: "Badge in Portuguese and Spanish",
      add: <>Put the badge, or a link to refy.design, in your site HTML and open an issue with the address. The button below prefills the title; keep its "Feito com Refy:" prefix. Each time refy.design is published, a script reads the HTML the site server returns, checks the link and adds the site to the list with the name and description from the page itself. If the link goes away, the site leaves the list at the next check. The script identifies itself as <code>refy-showcase/1.0</code> and follows robots.txt.</>,
      button: "Add my site" },
    es: { s: [["lista", "Quién lo usa"], ["selo", "Sello para el pie de página"], ["adicionar", "Cómo entrar en la lista"], ["licenca", "Licencia y crédito"]] as Array<[string, string]>,
      license: <>Refy se distribuye con la <a href={`${repo}/blob/main/LICENSE`}>licencia Apache 2.0</a>, que no exige crédito en un sitio. El sello Hecho con Refy es un pedido, no una obligación. El sitio que lleva el sello, o un enlace a refy.design, entra en la lista de esta página, comprobada cada vez que se publica refy.design.</>,
      empty: "Todavía no hay sitios en la lista.", scheme: { light: "claro", dark: "oscuro" }, copy: "Copiar el sello", copied: "Copiado",
      seal: <>El sello es opcional. Es HTML con el SVG dentro, así que no carga nada de refy.design, no hace llamadas de red y no rastrea a quien visita el sitio. Pega en el pie de página la versión que combina con el fondo.</>, others: "Sello en portugués y en inglés",
      add: <>Pon el sello, o un enlace a refy.design, en el HTML del sitio y abre una issue con la dirección. El botón de abajo ya completa el título; mantén el prefijo "Feito com Refy:". Cada vez que se publica refy.design, un script lee el HTML que entrega el servidor del sitio, comprueba el enlace y agrega el sitio a la lista con el nombre y la descripción de la propia página. Si el enlace desaparece, el sitio sale de la lista en la siguiente comprobación. El script se presenta como <code>refy-showcase/1.0</code> y respeta el robots.txt.</>,
      button: "Agregar mi sitio" },
  }[locale];
  const order = [locale, ...(["pt", "en", "es"] as Locale[]).filter((l) => l !== locale)];
  const badgeBlocks = (l: Locale) => schemes.map((scheme) => (
    <div key={`${l}-${scheme}`} className={styles.builtBadgeItem}>
      <p className={scheme === "dark" ? styles.builtBadgeDark : styles.builtBadgeLight} aria-hidden="true" dangerouslySetInnerHTML={{ __html: badgeSvg(l, scheme) }} />
      <CodeBlock label={`${localeNames[l]} · ${text.scheme[scheme]}`} language="html" wrap code={badgeSnippet(l, scheme)} copyLabel={`${text.copy}: ${localeNames[l]}, ${text.scheme[scheme]}`} copiedLabel={text.copied} />
    </div>
  ));
  return {
    sections: text.s,
    body: (<>
      <section id="lista"><h2>{text.s[0][1]}</h2>
        {showcaseEntries.length ? showcaseEntries.map((entry) => (
          <section key={entry.url}>
            <h3><a href={entry.url}>{entry.name}</a></h3>
            <p>{new URL(entry.url).hostname}</p>
            {entry.line && <p>{entry.line}</p>}
          </section>
        )) : <p>{text.empty}</p>}
      </section>
      <section id="selo"><h2>{text.s[1][1]}</h2><p>{text.seal}</p>
        {badgeBlocks(locale)}
        <details className={styles.builtBadgeMore}><summary>{text.others}</summary>
          {order.slice(1).map((l) => <div key={l}>{badgeBlocks(l)}</div>)}
        </details>
      </section>
      <section id="adicionar"><h2>{text.s[2][1]}</h2><p>{text.add}</p><p><a href={issueHref(locale)}>{text.button}</a></p></section>
      <section id="licenca"><h2>{text.s[3][1]}</h2><p>{text.license}</p></section>
    </>),
  };
}
