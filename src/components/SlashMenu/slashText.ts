// Regras puras do SlashMenu: filtrar os blocos e o markdown de cada bloco num campo de texto comum.
// O Mobile tem uma cópia igual (packages/native).
import type { SlashBlock, SlashMenuItem } from "../../contracts/slash-menu";
import { normalize } from "../Mentions/mentionText";

/** Markdown que cada bloco põe no lugar de "/texto" num campo comum. */
export const BLOCK_MARKDOWN: Record<SlashBlock, string> = {
  paragraph: "",
  heading: "## ",
  subheading: "### ",
  bulletList: "- ",
  orderedList: "1. ",
  quote: "> ",
  divider: "---\n",
};

/** Texto que entra no campo comum quando o item é escolhido. */
export const insertFor = (item: SlashMenuItem) => item.insert ?? (item.block ? BLOCK_MARKDOWN[item.block] : "");

/** Filtra por nome, descrição e palavras-chave, sem acento; quem começa com o texto vem primeiro. */
export function filterSlashItems(items: SlashMenuItem[], query: string, limit: number): SlashMenuItem[] {
  const q = normalize(query.trim());
  if (!q) return items.slice(0, limit);
  const scored: [number, number, SlashMenuItem][] = [];
  items.forEach((item, index) => {
    const label = normalize(item.label);
    const rest = normalize(`${item.description ?? ""} ${item.keywords ?? ""}`);
    const at = label.indexOf(q);
    const score = at === 0 ? 0 : at > 0 && /\s/.test(label[at - 1]) ? 1 : at > 0 ? 2 : rest.includes(q) ? 3 : -1;
    if (score >= 0) scored.push([score, index, item]);
  });
  return scored.sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, limit).map(([, , item]) => item);
}
