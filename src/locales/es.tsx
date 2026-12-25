"use client";
// LocaleProvider de um idioma só. O de "@refy-design/web" traz en, pt e es para quem troca de
// idioma na tela; site que fala só espanhol importa daqui e leva um dicionário em vez de três.
import { useMemo } from "react";
import type { ReactNode } from "react";
import { es } from "../lib/messages/es";
import { LocaleScopeProvider } from "../lib/locale";
import type { RefyMessages } from "../lib/locale";
import { mergeMessages } from "../lib/mergeMessages";
import type { DeepPartial } from "../lib/mergeMessages";

export { es as messages };

export interface LocaleProviderProps {
  /** Tag BCP 47 usada na formatação de datas e números. Padrão: "es". */
  locale?: string;
  /** Substitui textos prontos, parcial ou inteiro. */
  messages?: DeepPartial<RefyMessages>;
  children: ReactNode;
}

/** Componentes abaixo dele falam espanhol. */
export function LocaleProvider({ locale = "es", messages, children }: LocaleProviderProps) {
  const merged = useMemo(() => mergeMessages(es, messages), [messages]);
  return <LocaleScopeProvider locale={locale} messages={merged}>{children}</LocaleScopeProvider>;
}
