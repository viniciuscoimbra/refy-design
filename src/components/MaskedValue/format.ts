/** Partes de um número que somem na máscara: algarismos, separadores e o sinal. */
const NUMERIC = new Set(["integer", "group", "decimal", "fraction", "minusSign", "plusSign", "exponentSeparator", "exponentInteger", "exponentMinusSign", "compact"]);
const DOTS = "••••";

export interface MaskedFormat {
  /** O valor pronto para mostrar. */
  text: string;
  /** A máscara: "••••" no lugar do número, com o símbolo da moeda onde o locale o põe. */
  mask: string;
  /** Mesma largura do valor sem carregar o valor: algarismos (e, num texto, letras) viram "0"; com dígitos tabulares a largura do número é a mesma. */
  ghost: string;
  /** O símbolo da moeda como o Intl escreveu ("R$", "$", "€"), para a tela poder desenhá-lo à parte. */
  symbol?: string;
}

/**
 * Formata o valor no locale e monta a máscara a partir das partes do Intl, para o símbolo e o espaço
 * ficarem onde o idioma manda ("R$ ••••" em pt-BR, "$••••" em en, "•••• €" em es).
 */
export function formatMaskedValue(
  value: number | string,
  locale: string,
  currency?: string,
  options?: Intl.NumberFormatOptions,
  mask?: string,
): MaskedFormat {
  if (typeof value === "string") {
    return { text: value, mask: mask ?? DOTS, ghost: value.replace(/[\p{L}\p{N}]/gu, "0") };
  }
  let format: Intl.NumberFormat;
  try {
    format = new Intl.NumberFormat(locale, currency ? { style: "currency", currency, ...options } : options);
  } catch {
    format = new Intl.NumberFormat(undefined, options);
  }
  const parts = format.formatToParts(value);
  const text = parts.map((part) => part.value).join("");
  let built = "";
  let inNumber = false;
  for (const part of parts) {
    // O sinal some sem virar outro "••••": "-$1,320.75" fica "$••••", igual a um positivo.
    if (part.type === "minusSign" || part.type === "plusSign") continue;
    if (NUMERIC.has(part.type)) {
      if (!inNumber) built += DOTS;
      inNumber = true;
    } else {
      built += part.value;
      inNumber = false;
    }
  }
  // Só algarismos e sinal guardam segredo: viram "0" (tão ou mais largo que o sinal, em dígitos
  // tabulares), e o símbolo da moeda fica, para a largura bater com a do valor.
  const ghost = parts.map((part) => (part.type === "minusSign" || part.type === "plusSign" ? "0" : part.value.replace(/\p{Nd}/gu, "0"))).join("");
  const symbol = parts.find((part) => part.type === "currency")?.value;
  return { text, mask: mask ?? built.trim(), ghost, symbol };
}
