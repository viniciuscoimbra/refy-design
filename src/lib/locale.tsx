"use client";
import { createContext, useContext, useMemo } from "react";
import type { ReactNode } from "react";
import { en } from "./messages/all";
import type { RefyMessages } from "./messages/all";

export type { RefyMessages };

// Sem provider não há dicionário no contexto: cada componente cai no próprio texto em inglês, que
// ele importa sozinho. Assim uma tela sem LocaleProvider não leva os textos dos outros componentes.
interface LocaleScope { locale: string; messages?: RefyMessages; textLocale?: string }
const Context = createContext<LocaleScope>({ locale: "en" });

/**
 * Uso interno (fora de src/index.ts): o contexto de idioma com o dicionário completo já em mãos. O
 * LocaleProvider (localeProvider.tsx) monta o dicionário e passa por aqui. Os três idiomas embutidos
 * moram em localeProvider.tsx: quem só usa este provider (o site refy.design) baixa só o idioma da página.
 */
export function LocaleScopeProvider({ locale, messages, children }: { locale: string; messages?: RefyMessages; children: ReactNode }) {
  const value = useMemo(() => ({ locale, messages }), [locale, messages]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

/** Tag de idioma em vigor, para `Intl` e `toLocaleString`. */
export function useLocale() { return useContext(Context).locale; }

/**
 * Uso interno: a prop `locale` de um componente vale para ele e para tudo o que ele monta dentro
 * (o Calendar do PropertyPicker, o NumberInput do GuestPicker, os grupos aninhados do ModifierGroup).
 * Os textos continuam no idioma das mensagens, e é esse idioma que `useTextLocale` devolve.
 */
export function LocaleOverride({ locale, children }: { locale?: string; children: ReactNode }) {
  const outer = useContext(Context);
  const value = useMemo(
    () => (locale ? { locale, messages: outer.messages, textLocale: outer.textLocale ?? outer.locale } : outer),
    [locale, outer],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

/** Uso interno: idioma das mensagens, para regra de plural que acompanha a palavra. */
export function useTextLocale() {
  const { locale, textLocale } = useContext(Context);
  return textLocale ?? locale;
}

/** Textos prontos de um componente no idioma em vigor. */
export function useMessages<K extends keyof RefyMessages>(component: K): RefyMessages[K] {
  return useContext(Context).messages?.[component] ?? en[component];
}

/** Uso interno: o componente passa o próprio texto em inglês e não puxa o dicionário inteiro. */
export function useComponentMessages<K extends keyof RefyMessages>(component: K, fallback: RefyMessages[K]): RefyMessages[K] {
  return useContext(Context).messages?.[component] ?? fallback;
}
