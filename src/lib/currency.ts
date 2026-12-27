"use client";
import { currencyOf } from "./currencyOf";
import { useLocale } from "./locale";

/** Moeda do idioma em vigor (LocaleProvider), para `Intl.NumberFormat`. */
export function useCurrency(): string {
  return currencyOf(useLocale());
}
