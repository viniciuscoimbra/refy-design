// Ganchos comuns às famílias da curadoria, iguais na web e no React Native.
import { useCallback, useState, useSyncExternalStore } from "react";

import type { Props } from "./curated-data.js";

/**
 * O GenericBinder do @a2ui/web_core 0.15 junta as props resolvidas às anteriores e nunca apaga:
 * um `updateComponents` que tira `action` deixava a peça clicável, mandando o evento antigo.
 * Aqui só passa o que a mensagem atual traz (e o `setX` dos campos que ela liga).
 */
export function currentProps(props: Props, properties: unknown): Props {
  if (!properties || typeof properties !== "object") return props;
  const own = properties as Record<string, unknown>;
  const out: Props = {};
  for (const [key, value] of Object.entries(props)) {
    const field = /^set[A-Z]/.test(key) ? key[3].toLowerCase() + key.slice(4) : key;
    if (key in own || (field !== key && field in own)) out[key] = value;
  }
  return out;
}

/**
 * Valor que a pessoa troca mesmo quando o agente mandou um literal em vez de `{"@path"}`: o
 * `setX` do binder só grava com caminho, e o controle ficava travado no valor da mensagem.
 * A cópia local segue o valor do agente sempre que ele muda.
 */
export function useEcho<T>(value: T): [T, (next: T) => void] {
  const key = JSON.stringify(value) ?? "undefined";
  const [state, setState] = useState({ key, local: value });
  if (state.key !== key) {
    const next = { key, local: value };
    setState(next);
    return [value, (local: T) => setState({ key, local })];
  }
  return [state.local, (local: T) => setState({ key, local })];
}

type Model = { properties?: unknown; onUpdated?: { subscribe(listener: () => void): { unsubscribe(): void } } } | undefined;

/**
 * A mensagem atual da peça. No caminho do NodeResolver o React reaproveita as props quando só some
 * um campo (ex.: `action`), e o render não roda de novo; escutar o modelo garante que roda.
 */
export function useProperties(model: Model): unknown {
  const subscribe = useCallback(
    (listener: () => void) => {
      const subscription = model?.onUpdated?.subscribe(listener);
      return () => subscription?.unsubscribe();
    },
    [model],
  );
  return useSyncExternalStore(subscribe, () => model?.properties);
}

/** Endereço absoluto http(s) com host e sem espaço; o resto não abre no celular nem deve sair do app. */
export function videoUrl(value: unknown): string | undefined {
  if (typeof value !== "string" || /\s/.test(value)) return undefined;
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") && url.hostname ? value : undefined;
  } catch {
    return undefined;
  }
}
