// Regras do ModifierGroup, sem React: modo do grupo, limites de cada opção, grátis, preço dos
// adicionais e validação dos obrigatórios. O nativo usa uma cópia idêntica
// (packages/native/src/pure/modifiers.ts), e os templates usam as mesmas funções para o total e o erro.
// Tipos repetidos do contrato (src/contracts/modifier-group.ts), sem import: o arquivo é copiado igual para o nativo.
interface ModifierOption {
  id: string;
  label: string;
  description?: string;
  price?: number;
  image?: string;
  soldOut?: boolean;
  disabled?: boolean;
  max?: number;
  groups?: ModifierGroupData[];
}
interface ModifierGroupData {
  id: string;
  label: string;
  description?: string;
  min?: number;
  max?: number;
  freeCount?: number;
  options: ModifierOption[];
}
type ModifierValue = Record<string, number>;
type ModifierGroupMode = "radio" | "checkbox" | "quantity";

/** Opção com grupos dentro vale 1 unidade: a quantidade não combina com escolhas aninhadas. */
export const optionCap = (option: ModifierOption) => (option.groups?.length ? 1 : Math.max(1, Math.floor(option.max ?? 1)));

/** Mínimo e máximo do grupo, já saneados (máximo nunca abaixo do mínimo). */
export function groupLimits(group: Pick<ModifierGroupData, "min" | "max">) {
  const min = Math.max(0, Math.floor(group.min ?? 0));
  const max = group.max == null ? Infinity : Math.max(min, Math.floor(group.max));
  return { min, max };
}

/**
 * Rádio só com mínimo e máximo 1 e nenhuma opção com quantidade; quantidade se alguma opção passa de 1.
 * Opcional com máximo 1 é caixa: dá para desmarcar, e marcar outra troca a escolha (ver `swaps`).
 */
export function modifierMode(group: Pick<ModifierGroupData, "min" | "max" | "options">): ModifierGroupMode {
  if (group.options.some((o) => optionCap(o) > 1)) return "quantity";
  const { min, max } = groupLimits(group);
  return min === 1 && max === 1 ? "radio" : "checkbox";
}

/** Caixa de no máximo 1: marcar outra opção troca, em vez de travar em "limite atingido". */
export const swaps = (group: Pick<ModifierGroupData, "min" | "max" | "options">) => modifierMode(group) !== "quantity" && groupLimits(group).max === 1;

const units = (value: ModifierValue | undefined, id: string) => Math.max(0, Math.floor(value?.[id] ?? 0));

/** Unidades escolhidas no grupo (sem contar os grupos de dentro). */
export function groupUnits(group: Pick<ModifierGroupData, "options">, value: ModifierValue | undefined) {
  return group.options.reduce((sum, o) => sum + units(value, o.id), 0);
}

/** Ids de tudo que mora dentro de uma opção, em qualquer nível. */
export function nestedIds(option: ModifierOption): string[] {
  return (option.groups ?? []).flatMap((g) => g.options.flatMap((o) => [o.id, ...nestedIds(o)]));
}

/** Quantas unidades a opção aceita agora: o limite dela e o que sobra no grupo. Esgotada não sobe. */
export function optionBounds(group: ModifierGroupData, option: ModifierOption, value: ModifierValue | undefined) {
  const current = units(value, option.id);
  if (option.soldOut || option.disabled) return { min: 0, max: current };
  const { max } = groupLimits(group);
  const room = max - (groupUnits(group, value) - current);
  if (swaps(group)) return { min: 0, max: 1 };
  return { min: 0, max: Math.max(current, Math.min(optionCap(option), room)) };
}

/** Tira do valor as opções sem unidade, para o `onChange` sair limpo. */
export function cleanModifiers(value: ModifierValue): ModifierValue {
  const out: ModifierValue = {};
  for (const [id, n] of Object.entries(value)) if (n > 0) out[id] = n;
  return out;
}

/**
 * Aplica uma nova quantidade a uma opção do grupo. No rádio, escolher uma limpa as outras; zerar uma
 * opção apaga também o que estava escolhido nos grupos de dentro dela.
 */
export function setModifier(group: ModifierGroupData, optionId: string, next: number, value: ModifierValue | undefined): ModifierValue {
  const option = group.options.find((o) => o.id === optionId);
  const out: ModifierValue = { ...(value ?? {}) };
  if (!option) return cleanModifiers(out);
  const { max } = optionBounds(group, option, value);
  const amount = Math.min(max, Math.max(0, Math.round(next)));
  const clear = (o: ModifierOption) => {
    delete out[o.id];
    for (const id of nestedIds(o)) delete out[id];
  };
  if (swaps(group) && amount > 0) for (const o of group.options) if (o.id !== optionId) clear(o);
  if (amount > 0) out[optionId] = amount;
  else clear(option);
  return cleanModifiers(out);
}

/** Preço dos adicionais de um grupo e dos grupos de dentro: as unidades mais baratas saem grátis. */
export function groupPrice(group: ModifierGroupData, value: ModifierValue | undefined): number {
  const prices: number[] = [];
  let nested = 0;
  for (const o of group.options) {
    const n = units(value, o.id);
    for (let i = 0; i < n; i++) prices.push(Math.max(0, o.price ?? 0));
    if (n > 0) for (const g of o.groups ?? []) nested += groupPrice(g, value);
  }
  prices.sort((a, b) => a - b);
  const free = Math.max(0, Math.floor(group.freeCount ?? 0));
  return prices.slice(free).reduce((sum, p) => sum + p, 0) + nested;
}

/** Soma dos adicionais de todos os grupos de um item, por unidade do item. */
export function modifiersPrice(groups: ModifierGroupData[], value: ModifierValue | undefined) {
  return groups.reduce((sum, g) => sum + groupPrice(g, value), 0);
}

/** Grupo fora da regra: faltou escolher (`min`) ou passou do limite (`max`). */
export interface ModifierIssue {
  groupId: string;
  label: string;
  kind: "min" | "max";
  min: number;
  max: number;
  chosen: number;
}

/**
 * Confere os grupos do item na ordem da tela, entrando nos grupos das opções escolhidas. A primeira
 * pendência é a que a tela mostra e para onde rola. Lista vazia: pode adicionar.
 */
export function validateModifiers(groups: ModifierGroupData[], value: ModifierValue | undefined): ModifierIssue[] {
  const issues: ModifierIssue[] = [];
  for (const g of groups) {
    const { min, max } = groupLimits(g);
    const chosen = groupUnits(g, value);
    if (chosen < min) issues.push({ groupId: g.id, label: g.label, kind: "min", min, max, chosen });
    else if (chosen > max) issues.push({ groupId: g.id, label: g.label, kind: "max", min, max, chosen });
    for (const o of g.options) if (units(value, o.id) > 0 && o.groups?.length) issues.push(...validateModifiers(o.groups, value));
  }
  return issues;
}

/** Os obrigatórios primeiro, mantendo a ordem dentro de cada parte (regra dos cardápios de entrega). */
export function requiredFirst<T extends Pick<ModifierGroupData, "min">>(groups: T[]): T[] {
  return [...groups.filter((g) => (g.min ?? 0) > 0), ...groups.filter((g) => !((g.min ?? 0) > 0))];
}
