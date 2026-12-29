// Corpo dos Padrões (baixa ao abrir a página). Rótulo, descrição e sumário ficam em SitePatternsMeta.
import { useId, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { BarChart, Button, Callout, CodeBlock, EmptyState, Input, ProgressBar, Skeleton, Snackbar, Spinner, Table } from "../../index";
import styles from "./RefySitePage.module.css";
import type { Locale } from "./i18n";
import { patternHeadings } from "./SitePatternsMeta";
import type { PatternTopic } from "./SitePatternsMeta";
import { linkFamilies } from "./FamilyLinks";

type L3 = Record<Locale, string>;
const l = (pt: string, en: string, es: string): L3 => ({ pt, en, es });

type FieldName = "name" | "email" | "phone";
const formText = {
  name: l("Nome", "Name", "Nombre"),
  email: l("E-mail", "Email", "Correo"),
  phone: l("Telefone (opcional)", "Phone (optional)", "Teléfono (opcional)"),
  emailHint: l("Para onde vai o recibo.", "Where the receipt goes.", "Adónde va el recibo."),
  nameError: l("Digite o seu nome.", "Enter your name.", "Escribe tu nombre."),
  emailMissing: l("Digite o seu e-mail.", "Enter your email.", "Escribe tu correo."),
  emailFormat: l("Digite um e-mail com @, como ana@exemplo.com.", "Enter an email with @, like ana@example.com.", "Escribe un correo con @, como ana@ejemplo.com."),
  phoneFormat: l("Use só números, com DDD: 11 91234 5678.", "Use digits only, with area code: 415 555 0132.", "Usa solo números, con código de área: 11 1234 5678."),
  submit: l("Criar conta", "Create account", "Crear cuenta"),
  summary: (count: number) => l(
    count === 1 ? "Corrija 1 campo para criar a conta" : `Corrija ${count} campos para criar a conta`,
    count === 1 ? "Fix 1 field to create the account" : `Fix ${count} fields to create the account`,
    count === 1 ? "Corrige 1 campo para crear la cuenta" : `Corrige ${count} campos para crear la cuenta`,
  ),
  done: l("Conta criada. O recibo vai para o seu e-mail.", "Account created. The receipt goes to your email.", "Cuenta creada. El recibo va a tu correo."),
};

/** Regras do exemplo. Devolve a mensagem de erro do campo, ou vazio. */
function check(field: FieldName, value: string, locale: Locale): string {
  const text = value.trim();
  if (field === "name") return text ? "" : formText.nameError[locale];
  if (field === "email") return !text ? formText.emailMissing[locale] : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text) ? "" : formText.emailFormat[locale];
  return !text || /^[\d\s()+-]{8,}$/.test(text) ? "" : formText.phoneFormat[locale];
}

const fields: FieldName[] = ["name", "email", "phone"];

/** Formulário de exemplo: erro ao sair do campo, correção ao vivo e resumo com foco ao enviar. */
function FormExample({ locale }: { locale: Locale }) {
  const base = useId();
  const id = (field: FieldName) => `${base}-${field}`;
  const [values, setValues] = useState<Record<FieldName, string>>({ name: "", email: "", phone: "" });
  const [touched, setTouched] = useState<Record<FieldName, boolean>>({ name: false, email: false, phone: false });
  const [summary, setSummary] = useState<FieldName[] | null>(null);
  const [sent, setSent] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const error = (field: FieldName) => (touched[field] ? check(field, values[field], locale) : "");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setTouched({ name: true, email: true, phone: true });
    const wrong = fields.filter((field) => check(field, values[field], locale));
    setSent(wrong.length === 0);
    setSummary(wrong.length ? wrong : null);
    // O resumo recebe o foco: o leitor de tela anuncia o título e a lista, e o Tab segue para os links.
    if (wrong.length) requestAnimationFrame(() => summaryRef.current?.focus());
  };
  const goTo = (field: FieldName) => (event: { preventDefault: () => void }) => {
    event.preventDefault();
    document.getElementById(id(field))?.focus();
  };

  return (
    <form className={styles.patternForm} noValidate onSubmit={submit} aria-label={formText.submit[locale]}>
      {summary && (
        <Callout ref={summaryRef} tabIndex={-1} role="alert" tone="danger" title={formText.summary(summary.length)[locale]}>
          <ul>{summary.map((field) => (
            <li key={field}><a href={`#${id(field)}`} onClick={goTo(field)}>{check(field, values[field], locale)}</a></li>
          ))}</ul>
        </Callout>
      )}
      {sent && <Callout tone="success" role="status" title={formText.done[locale]} />}
      {fields.map((field) => (
        <Input
          key={field}
          id={id(field)}
          name={field}
          type={field === "email" ? "email" : field === "phone" ? "tel" : "text"}
          autoComplete={field === "name" ? "name" : field === "email" ? "email" : "tel"}
          label={formText[field][locale]}
          hint={field === "email" ? formText.emailHint[locale] : undefined}
          required={field !== "phone"}
          aria-required={field !== "phone" || undefined}
          value={values[field]}
          error={error(field) || undefined}
          onChange={(event) => {
            const value = event.currentTarget.value;
            setValues((current) => ({ ...current, [field]: value }));
            setSent(false);
          }}
          onBlur={() => setTouched((current) => ({ ...current, [field]: true }))}
        />
      ))}
      <div><Button type="submit" variant="primary">{formText.submit[locale]}</Button></div>
    </form>
  );
}

const serverCode = `const response = await fetch("/api/contas", { method: "POST", body });
if (response.status === 422) {
  // { "fields": { "email": "Este e-mail já tem conta. Entre ou use outro." } }
  const { fields } = await response.json();
  setServerErrors(fields);   // cada mensagem vai para a prop error do campo dela
  focusSummary();            // e para o resumo, como um erro local
}`;

function formsPage(locale: Locale): ReactNode {
  const h = patternHeadings("formularios", locale);
  const t = {
    exemplo: l(
      "Envie vazio para ver o resumo; saia de um campo para ver o erro dele; corrija para ver o erro sumir enquanto digita.",
      "Submit it empty to see the summary; leave a field to see its error; fix it to watch the error go away as you type.",
      "Envíalo vacío para ver el resumen; sal de un campo para ver su error; corrígelo para ver el error desaparecer mientras escribes.",
    )[locale],
    estrutura: [
      l("Uma coluna. Duas colunas fazem o olho pular e a pessoa esquece campo; a exceção são pares curtos que andam juntos, como cidade e estado.", "One column. Two columns make the eye jump and people skip fields; the exception is short pairs that go together, like city and state.", "Una columna. Dos columnas hacen saltar la vista y la persona olvida campos; la excepción son pares cortos que van juntos, como ciudad y estado."),
      l("Rótulo sempre visível acima do campo, pela prop label. Placeholder some quando a pessoa digita e não serve de rótulo.", "A label always visible above the field, through the label prop. A placeholder disappears as people type and is not a label.", "Etiqueta siempre visible encima del campo, con la prop label. El placeholder desaparece al escribir y no sirve de etiqueta."),
      l("Dica de formato na prop hint, abaixo do campo, antes do erro acontecer. Quando há erro, ele ocupa o lugar da dica.", "Format hints go in the hint prop, below the field, before any error happens. When there is an error, it takes the hint's place.", "La pista de formato va en la prop hint, debajo del campo, antes de que ocurra el error. Cuando hay error, ocupa el lugar de la pista."),
      l("Opções que se excluem vão num RadioGroup ou Select; várias escolhas, em Checkbox. Agrupe o que pertence junto com um título.", "Mutually exclusive options go in a RadioGroup or Select; multiple choices, in Checkbox. Group what belongs together under a heading.", "Opciones excluyentes van en un RadioGroup o Select; varias elecciones, en Checkbox. Agrupa lo que va junto bajo un título."),
      l("Um botão de envio, primário, no fim, com o verbo do que acontece: Criar conta, não Enviar.", "One primary submit button at the end, with the verb of what happens: Create account, not Submit.", "Un botón de envío, primario, al final, con el verbo de lo que pasa: Crear cuenta, no Enviar."),
    ],
    obrigatorio: l(
      "Peça só o que vai usar. Se a maior parte é obrigatória, marque as exceções com (opcional) no rótulo, como no exemplo; se a maior parte é opcional, marque as obrigatórias. Nos obrigatórios, passe required: o navegador e o leitor de tela sabem que o campo é obrigatório. Use noValidate no form para os balões do navegador não competirem com as mensagens do refy.",
      "Ask only for what you will use. If most fields are required, mark the exceptions with (optional) in the label, as in the example; if most are optional, mark the required ones. On required fields pass required: the browser and screen readers know the field is required. Use noValidate on the form so browser bubbles do not compete with refy's messages.",
      "Pide solo lo que vas a usar. Si casi todo es obligatorio, marca las excepciones con (opcional) en la etiqueta, como en el ejemplo; si casi todo es opcional, marca los obligatorios. En los obligatorios pasa required: el navegador y el lector de pantalla saben que el campo es obligatorio. Usa noValidate en el form para que los globos del navegador no compitan con los mensajes de refy.",
    )[locale],
    quando: [
      l("Ao sair do campo (blur), não a cada tecla: ninguém quer ouvir que o e-mail está errado no segundo caractere.", "When the person leaves the field (blur), not on every keystroke: nobody wants to hear the email is wrong at the second character.", "Al salir del campo (blur), no a cada tecla: nadie quiere oír que el correo está mal en el segundo carácter."),
      l("Depois que o erro apareceu, revalide a cada tecla, para ele sumir assim que a pessoa corrigir.", "Once the error is showing, revalidate on every keystroke so it disappears as soon as the person fixes it.", "Cuando el error ya está a la vista, revalida a cada tecla, para que desaparezca en cuanto la persona corrija."),
      l("Ao enviar, valide tudo de novo, inclusive os campos em que a pessoa nunca entrou.", "On submit, validate everything again, including fields the person never entered.", "Al enviar, valida todo de nuevo, incluso los campos en los que la persona nunca entró."),
      l("Não desabilite o botão de envio para impedir o erro: botão desabilitado não diz o que falta. Deixe enviar e mostre o resumo.", "Do not disable the submit button to prevent errors: a disabled button does not say what is missing. Let people submit and show the summary.", "No deshabilites el botón de envío para evitar el error: un botón deshabilitado no dice qué falta. Deja enviar y muestra el resumen."),
    ],
    resumo: l(
      "Ao enviar com erro, um Callout de perigo no topo do formulário diz quantos campos faltam e lista cada erro como link para o campo. O resumo recebe o foco (tabIndex -1 e role alert), e o leitor de tela anuncia a lista. Cada erro também continua no próprio campo, pela prop error, que marca aria-invalid e liga a mensagem com aria-describedby.",
      "On a submit with errors, a danger Callout at the top of the form says how many fields are left and lists each error as a link to its field. The summary takes focus (tabIndex -1 and role alert), and the screen reader announces the list. Each error also stays on its own field, through the error prop, which sets aria-invalid and links the message with aria-describedby.",
      "Al enviar con error, un Callout de peligro arriba del formulario dice cuántos campos faltan y lista cada error como enlace a su campo. El resumen recibe el foco (tabIndex -1 y role alert), y el lector de pantalla anuncia la lista. Cada error también queda en su propio campo, con la prop error, que marca aria-invalid y une el mensaje con aria-describedby.",
    )[locale],
    servidor: l(
      "Erro que só o servidor sabe (e-mail já cadastrado, cupom vencido) segue o mesmo caminho: a mensagem vai para o campo dela e para o resumo. Falha que não é de campo (sem conexão, servidor fora) vai no resumo, com o que fazer a seguir, e o que a pessoa digitou fica onde está.",
      "Errors only the server knows (email already registered, expired coupon) follow the same path: the message goes to its field and to the summary. A failure that is not about a field (no connection, server down) goes in the summary, with what to do next, and what the person typed stays put.",
      "Los errores que solo conoce el servidor (correo ya registrado, cupón vencido) siguen el mismo camino: el mensaje va a su campo y al resumen. Una falla que no es de un campo (sin conexión, servidor caído) va en el resumen, con qué hacer después, y lo que la persona escribió queda donde está.",
    )[locale],
  };
  return (<>
    <section id="exemplo"><h2>{h.exemplo}</h2><p>{t.exemplo}</p><FormExample locale={locale} /></section>
    <section id="estrutura"><h2>{h.estrutura}</h2><ul>{t.estrutura.map((item) => <li key={item.en}>{item[locale]}</li>)}</ul></section>
    <section id="obrigatorio"><h2>{h.obrigatorio}</h2><p>{t.obrigatorio}</p></section>
    <section id="quando"><h2>{h.quando}</h2><ul>{t.quando.map((item) => <li key={item.en}>{item[locale]}</li>)}</ul></section>
    <section id="resumo"><h2>{h.resumo}</h2><p>{t.resumo}</p></section>
    <section id="servidor"><h2>{h.servidor}</h2><p>{t.servidor}</p><CodeBlock code={serverCode} language="ts" /></section>
  </>);
}


// ---------- Carregamento e estado vazio ----------

const loadingRows: Array<[L3, L3]> = [
  [l("Menos de 1 segundo", "Under 1 second", "Menos de 1 segundo"), l("Nada. Indicador que pisca e some cansa mais que a espera.", "Nothing. An indicator that flashes and disappears is more tiring than the wait.", "Nada. Un indicador que parpadea y desaparece cansa más que la espera.")],
  [l("Conteúdo com forma conhecida: lista, card, página", "Content with a known shape: list, card, page", "Contenido con forma conocida: lista, tarjeta, página"), l("Skeleton no formato do que vem, no mesmo tamanho, para a tela não pular quando o conteúdo chega.", "Skeleton in the shape of what is coming, at the same size, so the screen does not jump when the content arrives.", "Skeleton con la forma de lo que viene, del mismo tamaño, para que la pantalla no salte cuando llega el contenido.")],
  [l("Ação de um botão: salvar, enviar", "A button's action: save, send", "Acción de un botón: guardar, enviar"), l("Button com loading: o rótulo fica, o botão não aceita segundo clique.", "Button with loading: the label stays and the button does not take a second click.", "Button con loading: la etiqueta queda y el botón no acepta un segundo clic.")],
  [l("Processo que dá para medir: envio de arquivo, importação", "A process you can measure: file upload, import", "Proceso que se puede medir: subida de archivo, importación"), l("ProgressBar com value e o texto do que falta.", "ProgressBar with value and text saying what is left.", "ProgressBar con value y el texto de lo que falta.")],
  [l("Espera sem forma e sem medida", "A wait with no shape and no measure", "Espera sin forma y sin medida"), l("Spinner, com um rótulo que diga o que está carregando.", "Spinner, with a label that says what is loading.", "Spinner, con una etiqueta que diga qué está cargando.")],
];

function loadingPage(locale: Locale): ReactNode {
  const h = patternHeadings("carregamento", locale);
  const t = {
    when: l("Quando", "When", "Cuándo")[locale],
    use: l("Use", "Use", "Usa")[locale],
    demo: l("Lista carregando, botão salvando, envio a 64% e espera sem forma.", "A list loading, a button saving, an upload at 64% and a wait with no shape.", "Lista cargando, botón guardando, subida al 64% y espera sin forma.")[locale],
    save: l("Salvar", "Save", "Guardar")[locale],
    upload: l("Enviando foto.jpg: 64%", "Uploading photo.jpg: 64%", "Subiendo foto.jpg: 64%")[locale],
    spinner: l("Carregando pedidos", "Loading orders", "Cargando pedidos")[locale],
    leitor: l(
      "Skeleton é só desenho (aria-hidden): sozinho, o leitor de tela não sabe que algo carrega. Marque a área com aria-busy enquanto carrega e ponha um texto curto num role status, visível ou só para o leitor. O Spinner já é role status com rótulo; a ProgressBar indeterminada marca aria-busy e a determinada informa o valor. O site do refy faz assim em todo carregamento.",
      "Skeleton is drawing only (aria-hidden): on its own, a screen reader does not know anything is loading. Mark the area with aria-busy while it loads and put short text in a role status, visible or for screen readers only. Spinner is already a role status with a label; an indeterminate ProgressBar sets aria-busy and a determinate one reports its value. The refy site does this on every load.",
      "Skeleton es solo dibujo (aria-hidden): solo, el lector de pantalla no sabe que algo carga. Marca el área con aria-busy mientras carga y pon un texto corto en un role status, visible o solo para el lector. Spinner ya es role status con etiqueta; la ProgressBar indeterminada marca aria-busy y la determinada informa el valor. El sitio de refy lo hace así en cada carga.",
    )[locale],
    vazio: [
      l("Primeiro uso: diga o que vai aparecer e dê o primeiro passo (EmptyState com action).", "First use: say what will show up and give the first step (EmptyState with action).", "Primer uso: di qué va a aparecer y da el primer paso (EmptyState con action)."),
      l("Busca ou filtro sem resultado: repita o termo e ofereça limpar os filtros.", "Search or filter with no results: repeat the term and offer to clear the filters.", "Búsqueda o filtro sin resultados: repite el término y ofrece limpiar los filtros."),
      l("Falhou ao carregar: não é vazio. Use um Callout de perigo com Tentar de novo, e mantenha na tela o que já carregou.", "Failed to load: that is not empty. Use a danger Callout with Try again, and keep on screen what already loaded.", "Falló la carga: no es vacío. Usa un Callout de peligro con Reintentar, y mantén en pantalla lo que ya cargó."),
    ],
    emptyTitle: l("Nada com “azul”", "Nothing matching “blue”", "Nada con “azul”")[locale],
    emptyMessage: l("Confira a grafia ou tire um filtro.", "Check the spelling or remove a filter.", "Revisa la ortografía o quita un filtro.")[locale],
    clear: l("Limpar filtros", "Clear filters", "Limpiar filtros")[locale],
  };
  return (<>
    <section id="qual"><h2>{h.qual}</h2>
      <div className={`${styles.foundationTable} ${styles.foundationStatesTable}`}><table>
        <thead><tr><th scope="col">{t.when}</th><th scope="col">{t.use}</th></tr></thead>
        <tbody>{loadingRows.map(([when, use]) => <tr key={when.en}><th scope="row">{when[locale]}</th><td>{use[locale]}</td></tr>)}</tbody>
      </table></div>
    </section>
    <section id="exemplo"><h2>{h.exemplo}</h2><p>{t.demo}</p>
      <div className={styles.patternLoading}>
        <div aria-hidden="true" className={styles.patternSkeletonList}>
          {[0, 1, 2].map((row) => <div key={row} className={styles.patternSkeletonRow}><Skeleton circle width={36} height={36} /><div><Skeleton width="60%" /><Skeleton width="85%" height={12} /></div></div>)}
        </div>
        <div><Button variant="primary" loading>{t.save}</Button></div>
        <div><p>{t.upload}</p><ProgressBar value={64} aria-label={t.upload} /></div>
        <div><Spinner aria-label={t.spinner} /></div>
      </div>
    </section>
    <section id="leitor"><h2>{h.leitor}</h2><p>{t.leitor}</p></section>
    <section id="vazio"><h2>{h.vazio}</h2><ul>{t.vazio.map((item) => <li key={item.en}>{item[locale]}</li>)}</ul>
      <EmptyState title={t.emptyTitle} message={t.emptyMessage} action={<Button>{t.clear}</Button>} />
    </section>
  </>);
}

// ---------- Avisos ----------

const noticeRows: Array<[L3, string, L3]> = [
  [l("Um campo está errado", "A field is wrong", "Un campo está mal"), "error", l("Fica no campo até corrigir. Ver Formulários.", "Stays on the field until fixed. See Forms.", "Queda en el campo hasta corregir. Ver Formularios.")],
  [l("Algo da página que a pessoa precisa saber: limite do plano, seção que não carregou", "Something about the page people need to know: plan limit, a section that failed to load", "Algo de la página que la persona necesita saber: límite del plan, sección que no cargó"), "Callout", l("Fica no lugar, na página, até deixar de valer ou a pessoa fechar.", "Stays in place on the page until it no longer applies or the person closes it.", "Queda en su lugar, en la página, hasta dejar de valer o que la persona lo cierre.")],
  [l("Uma ação terminou: salvo, enviado, copiado", "An action finished: saved, sent, copied", "Una acción terminó: guardado, enviado, copiado"), "Toast", l("Aparece no canto e some sozinho em 5 s.", "Shows in a corner and goes away on its own after 5 s.", "Aparece en la esquina y se va solo en 5 s.")],
  [l("Uma ação que dá para desfazer: movido, arquivado", "An action that can be undone: moved, archived", "Una acción que se puede deshacer: movido, archivado"), "Snackbar", l("Uma linha com a ação Desfazer.", "One line with an Undo action.", "Una línea con la acción Deshacer.")],
  [l("Uma decisão que não se desfaz: excluir, pagar", "A decision that cannot be undone: delete, pay", "Una decisión que no se deshace: eliminar, pagar"), "AlertDialog", l("Para a tela até a pessoa decidir. Ver Conteúdo, Confirmação.", "Stops the screen until the person decides. See Content, Confirmation.", "Detiene la pantalla hasta que la persona decida. Ver Contenido, Confirmación.")],
  [l("Ajuda curta sobre um controle", "Short help about a control", "Ayuda corta sobre un control"), "Tooltip", l("Só no passar do mouse ou no foco. Nunca algo que a pessoa precise para seguir.", "Only on hover or focus. Never something the person needs to move on.", "Solo al pasar el mouse o con foco. Nunca algo que la persona necesite para seguir.")],
];

function noticesPage(locale: Locale): ReactNode {
  const h = patternHeadings("avisos", locale);
  const t = {
    case: l("Caso", "Case", "Caso")[locale],
    component: l("Componente", "Component", "Componente")[locale],
    demo: l("Callout de aviso na página e Snackbar com desfazer.", "A warning Callout on the page and a Snackbar with undo.", "Callout de aviso en la página y Snackbar con deshacer.")[locale],
    limitTitle: l("Você usou 9 de 10 projetos", "You have used 9 of 10 projects", "Usaste 9 de 10 proyectos")[locale],
    limitBody: l("No próximo, o plano Pro libera projetos sem limite.", "For the next one, the Pro plan unlocks unlimited projects.", "Para el próximo, el plan Pro libera proyectos sin límite.")[locale],
    moved: l("Pedido arquivado", "Order archived", "Pedido archivado")[locale],
    undo: l("Desfazer", "Undo", "Deshacer")[locale],
    tempo: l(
      "O Toast some em 5 s (duration) e para de contar enquanto o mouse ou o foco estão nele, para dar tempo de ler e de clicar na ação. Para algo que não pode passar despercebido, use duration={null}: ele fica até a pessoa fechar. O Toast e o Snackbar são role status, que o leitor de tela anuncia sem interromper o que está lendo. Callout e AlertDialog ficam até alguém tirar.",
      "Toast goes away after 5 s (duration) and stops counting while the mouse or focus is on it, so there is time to read and to click the action. For something that must not go unnoticed, use duration={null}: it stays until the person closes it. Toast and Snackbar are role status, which screen readers announce without interrupting what they are reading. Callout and AlertDialog stay until someone removes them.",
      "El Toast se va en 5 s (duration) y deja de contar mientras el mouse o el foco están en él, para dar tiempo de leer y de hacer clic en la acción. Para algo que no puede pasar desapercibido, usa duration={null}: queda hasta que la persona lo cierre. Toast y Snackbar son role status, que el lector de pantalla anuncia sin interrumpir lo que está leyendo. Callout y AlertDialog quedan hasta que alguien los quite.",
    )[locale],
    regras: [
      l("Erro que pede ação nunca vai em Toast: ele some antes de a pessoa agir. Vai no campo ou num Callout.", "An error that needs action never goes in a Toast: it disappears before the person acts. It goes on the field or in a Callout.", "Un error que pide acción nunca va en Toast: desaparece antes de que la persona actúe. Va en el campo o en un Callout."),
      l("Um aviso por vez no mesmo lugar. Dois Callouts empilhados viram ruído; junte num só.", "One notice at a time in the same place. Two stacked Callouts become noise; merge them into one.", "Un aviso a la vez en el mismo lugar. Dos Callouts apilados son ruido; júntalos en uno."),
      l("O tom segue o que aconteceu: success para concluído, warn para limite perto, danger para falha. Texto e ícone dizem o mesmo que a cor.", "The tone follows what happened: success for done, warn for a limit coming up, danger for a failure. Text and icon say the same as the color.", "El tono sigue lo que pasó: success para hecho, warn para un límite cerca, danger para una falla. Texto e icono dicen lo mismo que el color."),
      l("Não confirme o óbvio: se a mudança aparece na tela, um Toast de Salvo é dispensável.", "Do not confirm the obvious: if the change shows on screen, a Saved toast is unnecessary.", "No confirmes lo obvio: si el cambio se ve en pantalla, un Toast de Guardado sobra."),
    ],
  };
  return (<>
    <section id="qual"><h2>{h.qual}</h2>
      <div className={`${styles.foundationTable} ${styles.foundationStatesTable}`}><table>
        <thead><tr><th scope="col">{t.case}</th><th scope="col">{t.component}</th></tr></thead>
        <tbody>{noticeRows.map(([when, component, how]) => <tr key={component}><th scope="row">{when[locale]}</th><td><code>{component}</code><br />{how[locale]}</td></tr>)}</tbody>
      </table></div>
    </section>
    <section id="exemplo"><h2>{h.exemplo}</h2><p>{t.demo}</p>
      <div className={styles.patternNotices}>
        <Callout tone="warn" title={t.limitTitle}>{t.limitBody}</Callout>
        <Snackbar action={{ label: t.undo, onClick: () => undefined }}>{t.moved}</Snackbar>
      </div>
    </section>
    <section id="tempo"><h2>{h.tempo}</h2><p>{t.tempo}</p></section>
    <section id="regras"><h2>{h.regras}</h2><ul>{t.regras.map((item) => <li key={item.en}>{item[locale]}</li>)}</ul></section>
  </>);
}

// ---------- Dados e gráficos ----------

const chartRows: Array<[L3, string, L3]> = [
  [l("Valores exatos, para conferir ou comparar linha a linha", "Exact values, to check or compare row by row", "Valores exactos, para revisar o comparar fila por fila"), "Table", l("Gráfico mostra forma; quem precisa do número lê a tabela.", "A chart shows shape; whoever needs the number reads the table.", "El gráfico muestra forma; quien necesita el número lee la tabla.")],
  [l("Como algo mudou no tempo", "How something changed over time", "Cómo algo cambió en el tiempo"), "LineChart", l("Tempo no eixo horizontal. Até quatro séries; acima disso, separe.", "Time on the horizontal axis. Up to four series; beyond that, split them.", "Tiempo en el eje horizontal. Hasta cuatro series; más que eso, sepáralas.")],
  [l("Quanto cada categoria tem", "How much each category has", "Cuánto tiene cada categoría"), "BarChart", l("Barras em ordem de valor, começando do zero.", "Bars sorted by value, starting at zero.", "Barras en orden de valor, empezando desde cero.")],
  [l("Partes de um total, com poucas partes", "Parts of a whole, with few parts", "Partes de un total, con pocas partes"), "DonutChart", l("Até cinco fatias, somando 100%. Mais que isso vira barra.", "Up to five slices adding up to 100%. More than that becomes a bar chart.", "Hasta cinco porciones que suman 100%. Más que eso pasa a barras.")],
  [l("Volume acumulado no tempo", "Accumulated volume over time", "Volumen acumulado en el tiempo"), "AreaChart", l("Uma série, ou séries empilhadas que somam um total.", "One series, or stacked series that add up to a total.", "Una serie, o series apiladas que suman un total.")],
  [l("Tendência ao lado de um número", "A trend next to a number", "Tendencia al lado de un número"), "Sparkline", l("Sem eixo: o número ao lado diz o valor.", "No axis: the number next to it gives the value.", "Sin eje: el número al lado da el valor.")],
  [l("Relação entre duas medidas, distribuição, mapa de calor", "Relation between two measures, distribution, heat map", "Relación entre dos medidas, distribución, mapa de calor"), "D3Chart", l("type scatter, histogram, boxplot ou heatmap.", "type scatter, histogram, boxplot or heatmap.", "type scatter, histogram, boxplot o heatmap.")],
];

type Sale = { city: string; orders: number; revenue: number };
const sales: Sale[] = [
  { city: "Recife", orders: 412, revenue: 18430.5 },
  { city: "Curitiba", orders: 1287, revenue: 61210 },
  { city: "Belém", orders: 96, revenue: 3980.25 },
  { city: "Porto Alegre", orders: 803, revenue: 40115.9 },
];

function DataExample({ locale }: { locale: Locale }) {
  const tag = locale === "pt" ? "pt-BR" : locale === "es" ? "es" : "en-US";
  const money = (v: number) => v.toLocaleString(tag, { style: "currency", currency: "BRL" });
  const t = {
    city: l("Cidade", "City", "Ciudad")[locale],
    orders: l("Pedidos", "Orders", "Pedidos")[locale],
    revenue: l("Receita", "Revenue", "Ingresos")[locale],
    caption: l("Pedidos e receita por cidade em novembro", "Orders and revenue by city in November", "Pedidos e ingresos por ciudad en noviembre")[locale],
    chart: l("Pedidos por cidade", "Orders by city", "Pedidos por ciudad")[locale],
  };
  const ordered = [...sales].sort((a, b) => b.orders - a.orders);
  return (
    <div className={styles.patternData}>
      <Table<Sale>
        caption={t.caption}
        rows={sales}
        rowKey={(row) => row.city}
        columns={[
          { key: "city", header: t.city, cell: (row) => row.city, sortable: true },
          { key: "orders", header: t.orders, cell: (row) => row.orders.toLocaleString(tag), align: "num", sortable: true },
          { key: "revenue", header: t.revenue, cell: (row) => money(row.revenue), align: "num", sortable: true },
        ]}
      />
      <BarChart title={t.chart} label={`${t.chart}: ${ordered.map((row) => `${row.city} ${row.orders}`).join(", ")}`} items={ordered.map((row) => ({ label: row.city, value: row.orders }))} formatValue={(v) => v.toLocaleString(tag)} />
    </div>
  );
}

const seriesTokens = ["primary", "secondary", "tertiary", "quaternary", "quinary", "senary", "septenary", "octonary"];

function dataPage(locale: Locale): ReactNode {
  const h = patternHeadings("dados", locale);
  const t = {
    question: l("Pergunta", "Question", "Pregunta")[locale],
    component: l("Componente", "Component", "Componente")[locale],
    tabela: [
      l("Número alinha à direita, com algarismos da mesma largura: align=\"num\" faz os dois. Texto alinha à esquerda, e o cabeçalho segue a coluna.", "Numbers align right with digits of equal width: align=\"num\" does both. Text aligns left, and the header follows its column.", "Los números se alinean a la derecha con dígitos del mismo ancho: align=\"num\" hace las dos cosas. El texto se alinea a la izquierda y el encabezado sigue la columna."),
      l("Mesma unidade e mesmas casas decimais em toda a coluna; a unidade vai no cabeçalho ou no valor, nunca nos dois.", "Same unit and same decimal places down the whole column; the unit goes in the header or in the value, never both.", "Misma unidad y mismos decimales en toda la columna; la unidad va en el encabezado o en el valor, nunca en los dos."),
      l("Ordenar é clicar no cabeçalho: crescente, decrescente e de volta à ordem original. A coluna ordenada recebe aria-sort.", "Sorting is a click on the header: ascending, descending and back to the original order. The sorted column gets aria-sort.", "Ordenar es hacer clic en el encabezado: ascendente, descendente y de vuelta al orden original. La columna ordenada recibe aria-sort."),
      l("Ação em várias linhas: um Checkbox por linha e a BulkActionBar com a contagem e as ações, que aparece quando há seleção.", "Action on several rows: a Checkbox per row and the BulkActionBar with the count and actions, shown while something is selected.", "Acción en varias filas: un Checkbox por fila y la BulkActionBar con el conteo y las acciones, que aparece cuando hay selección."),
      l("Muitas linhas: pagination ou searchable, e loading com linhas de Skeleton enquanto chega.", "Many rows: pagination or searchable, and loading with Skeleton rows while it arrives.", "Muchas filas: pagination o searchable, y loading con filas de Skeleton mientras llega."),
    ],
    demo: l("A mesma venda em tabela, que ordena por qualquer coluna, e em barras, da maior para a menor.", "The same sales as a table, sortable by any column, and as bars, largest first.", "Las mismas ventas en tabla, que ordena por cualquier columna, y en barras, de mayor a menor.")[locale],
    cor: [
      l("O tema tem oito cores de série, de --chart-primary a --chart-octonary. A primeira é a cor da marca; as outras mudam de matiz, não só de claridade, para a vizinha não se confundir.", "The theme has eight series colors, from --chart-primary to --chart-octonary. The first is the brand color; the others change hue, not just lightness, so neighbors do not blur together.", "El tema tiene ocho colores de serie, de --chart-primary a --chart-octonary. El primero es el color de la marca; los otros cambian de matiz, no solo de claridad, para que la vecina no se confunda."),
      l("Cada série tem 3:1 contra o cartão e contra a página (WCAG 1.4.11). O gerador de tema já sai assim, e a validação avisa quando um tema seu fica abaixo.", "Each series has 3:1 against the card and against the page (WCAG 1.4.11). The theme generator already produces this, and validation warns when your theme falls below.", "Cada serie tiene 3:1 contra la tarjeta y contra la página (WCAG 1.4.11). El generador de tema ya sale así, y la validación avisa cuando tu tema queda debajo."),
      l("Cor nunca é a única pista: legenda, rótulo direto na linha ou na barra e o valor no tooltip dizem a mesma coisa.", "Color is never the only cue: the legend, a direct label on the line or bar and the value in the tooltip say the same thing.", "El color nunca es la única pista: la leyenda, la etiqueta directa en la línea o barra y el valor en el tooltip dicen lo mismo."),
      l("Cor de estado (sucesso, erro) não entra como série: verde e vermelho num gráfico parecem julgamento.", "State colors (success, error) are not series colors: green and red in a chart read as a verdict.", "Los colores de estado (éxito, error) no son series: verde y rojo en un gráfico parecen un juicio."),
    ],
    leitor: l(
      "Os gráficos do refy são role img com um label: escreva nele a conclusão e os números principais, como no exemplo acima, e não só o título. Para quem precisa de todos os valores, ponha a tabela com os mesmos dados ao lado ou atrás de um botão. A Table tem caption para o leitor de tela, mesmo quando o título já aparece na página.",
      "refy charts are role img with a label: write the takeaway and the main numbers there, as in the example above, not just the title. For anyone who needs every value, put the table with the same data next to it or behind a button. Table has a caption for screen readers, even when the title already shows on the page.",
      "Los gráficos de refy son role img con un label: escribe ahí la conclusión y los números principales, como en el ejemplo de arriba, y no solo el título. Para quien necesita todos los valores, pon la tabla con los mismos datos al lado o detrás de un botón. Table tiene caption para el lector de pantalla, aunque el título ya aparezca en la página.",
    )[locale],
  };
  return (<>
    <section id="qual"><h2>{h.qual}</h2>
      <div className={`${styles.foundationTable} ${styles.foundationStatesTable}`}><table>
        <thead><tr><th scope="col">{t.question}</th><th scope="col">{t.component}</th></tr></thead>
        <tbody>{chartRows.map(([question, component, how]) => <tr key={component}><th scope="row">{question[locale]}</th><td><code>{component}</code><br />{how[locale]}</td></tr>)}</tbody>
      </table></div>
    </section>
    <section id="tabela"><h2>{h.tabela}</h2><ul>{t.tabela.map((item) => <li key={item.en}>{item[locale]}</li>)}</ul></section>
    <section id="exemplo"><h2>{h.exemplo}</h2><p>{t.demo}</p><DataExample locale={locale} /></section>
    <section id="cor"><h2>{h.cor}</h2>
      <ul className={styles.patternSeries} aria-hidden="true">{seriesTokens.map((name) => <li key={name} className={styles[`patternSeries_${name}`]}>{`--chart-${name}`}</li>)}</ul>
      <ul>{t.cor.map((item) => <li key={item.en}>{item[locale]}</li>)}</ul>
    </section>
    <section id="leitor"><h2>{h.leitor}</h2><p>{t.leitor}</p></section>
  </>);
}

const pages: Record<PatternTopic, (locale: Locale) => ReactNode> = { formularios: formsPage, carregamento: loadingPage, avisos: noticesPage, dados: dataPage };

/** Corpo de uma página dos Padrões. */
export function PatternBody({ topic, locale }: { topic: PatternTopic; locale: Locale }) {
  return <>{linkFamilies(pages[topic](locale))}</>;
}
