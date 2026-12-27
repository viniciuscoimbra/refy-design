"use client";
// LocaleProvider de um idioma só. O de "@refy-design/web" traz en, pt e es para quem troca de
// idioma na tela; site que fala só português importa daqui e leva um dicionário em vez de três.
import { useMemo } from "react";
import type { ReactNode } from "react";
import { pt } from "../lib/messages/pt";
import { LocaleScopeProvider } from "../lib/locale";
import type { RefyMessages } from "../lib/locale";
import { mergeMessages } from "../lib/mergeMessages";
import type { DeepPartial } from "../lib/mergeMessages";

export { pt as messages };

export interface LocaleProviderProps {
  /** Opcional só neste import: tag BCP 47 usada na formatação de datas e números, padrão "pt-BR". O LocaleProvider importado de "@refy-design/web" é outro, exige `locale` e é só para tela que troca de idioma. */
  locale?: string;
  /** Troca textos prontos, parcial ou inteiro. Não serve para escolher o idioma: este import já traz o dicionário em português. */
  messages?: DeepPartial<RefyMessages>;
  children: ReactNode;
}

/** Componentes abaixo dele falam português. */
export function LocaleProvider({ locale = "pt-BR", messages, children }: LocaleProviderProps) {
  const merged = useMemo(() => mergeMessages(pt, messages), [messages]);
  return <LocaleScopeProvider locale={locale} messages={merged}>{children}</LocaleScopeProvider>;
}
