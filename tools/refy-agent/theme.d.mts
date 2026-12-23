// Tipos do gerador de tema usado pelo editor do Playground (o mesmo do refy_theme_generate).
export interface GeneratedTheme {
  name: string;
  label: string;
  description?: string;
  tokens: Record<string, string>;
  modes: { light: Record<string, string>; dark: Record<string, string> };
}
export function generateTheme(
  input: { name: string; primary: string; label?: string; description?: string; radius?: string; density?: string },
  context: { catalog: { themeTokens: readonly string[] }; foundations: unknown },
): { theme: GeneratedTheme; notes: string[]; validation: { passed: boolean; errors: string[]; warnings: string[] } };
