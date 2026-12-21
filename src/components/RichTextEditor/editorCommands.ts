// Único lugar do refy que usa document.execCommand. Ele está marcado como obsoleto, mas segue em
// todos os navegadores e é o que mantém o Ctrl/Cmd + Z do próprio navegador funcionando depois de
// negrito, lista e link; refazer isso com Range quebraria o desfazer. Tudo o que ele produz passa
// pela limpeza (sanitize.ts) antes de sair do editor, então <b>, <div> ou um style solto não vazam.

export type EditorCommand =
  | "bold"
  | "italic"
  | "insertUnorderedList"
  | "insertOrderedList"
  | "createLink"
  | "unlink"
  | "insertHTML"
  | "insertText"
  | "insertHorizontalRule"
  | "formatBlock";

/** Ajustes do editor: etiquetas em vez de style e parágrafo <p> no Enter. Chamado ao focar. */
export function prepareEditing() {
  run("styleWithCSS", "false");
  run("defaultParagraphSeparator", "p");
}

/** Roda um comando na seleção atual. Devolve `false` quando o navegador não o aceitou. */
export function runCommand(command: EditorCommand, value?: string): boolean {
  return run(command, value);
}

function run(command: string, value?: string): boolean {
  if (typeof document === "undefined" || typeof document.execCommand !== "function") return false;
  try {
    return document.execCommand(command, false, value);
  } catch {
    return false;
  }
}
