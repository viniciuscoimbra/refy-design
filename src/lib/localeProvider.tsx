"use client";
// LocaleProvider e os textos embutidos dos três idiomas. Separado de locale.tsx (contexto e hooks que
// todo componente importa) para quem não usa o LocaleProvider não levar pt e es juntos com o en.
import { useMemo } from "react";
import type { ReactNode } from "react";
import { en } from "./messages/all";
import { pt } from "./messages/pt";
import { es } from "./messages/es";
import { LocaleScopeProvider } from "./locale";
import type { RefyMessages } from "./locale";
import { mergeMessages as merge } from "./mergeMessages";
import type { DeepPartial } from "./mergeMessages";


/** Textos que os componentes trazem prontos, por idioma. Outro idioma entra por `messages`. */
export const builtInMessages: Record<"en" | "pt" | "es", RefyMessages> = { en, pt, es };

export interface LocaleProviderProps {
  /** Tag BCP 47, como "en", "pt-BR" ou "es". Define os textos prontos e a formatação de datas e números. */
  locale: string;
  /** Substitui textos prontos, parcial ou inteiro. Para um idioma sem tradução embutida, passe o objeto completo. */
  messages?: DeepPartial<RefyMessages>;
  children: ReactNode;
}


/** Idioma dos componentes abaixo dele. Sem provider, vale inglês. */
export function LocaleProvider({ locale, messages, children }: LocaleProviderProps) {
  const base = builtInMessages[locale.toLowerCase().split("-")[0] as "en" | "pt" | "es"] ?? en;
  const value = useMemo(() => ({ locale, messages: merge(base, messages) }), [locale, base, messages]);
  return <LocaleScopeProvider locale={value.locale} messages={value.messages}>{children}</LocaleScopeProvider>;
}
