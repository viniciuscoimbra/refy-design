// Fica fora de localeProvider.tsx porque as entradas de um idioma só (src/locales) precisam
// do merge sem importar o arquivo que traz os três dicionários.
export type DeepPartial<T> = { [K in keyof T]?: T[K] extends (...args: never[]) => unknown ? T[K] : T[K] extends object ? DeepPartial<T[K]> : T[K] };

export function mergeMessages<T>(base: T, patch: unknown): T {
  if (!patch || typeof patch !== "object") return base;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [key, value] of Object.entries(patch as Record<string, unknown>)) {
    const current = out[key];
    out[key] = value && typeof value === "object" && current && typeof current === "object" ? mergeMessages(current, value) : value ?? current;
  }
  return out as T;
}
