// Força da senha calculada no aparelho, sem dependência: comprimento, tipos de caractere, menos
// repetição e senhas comuns. Cópia fiel em packages/native/src/components/passwordStrength.ts.
import type { PasswordRule, PasswordStrengthResult } from "../../contracts/password-input";

const COMMON = ["password", "senha", "contraseña", "123456", "12345678", "qwerty", "abc123", "111111", "letmein", "admin", "welcome", "iloveyou"];

/**
 * Strength of a password: "empty", "weak", "medium" or "strong", with points from 0 to 6 and the
 * rules it meets. A failed rule caps it at "medium"; fewer than 8 characters is always "weak".
 */
export function passwordStrength(value: string, rules: PasswordRule[] = []): PasswordStrengthResult {
  const passed = rules.filter((rule) => rule.test(value)).map((rule) => rule.id);
  if (!value) return { level: "empty", score: 0, passed };
  const kinds = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter((kind) => kind.test(value)).length;
  let score = 0;
  if (value.length >= 8) score += 1;
  if (value.length >= 12) score += 1;
  if (value.length >= 16) score += 1;
  if (kinds >= 2) score += 1;
  if (kinds >= 3) score += 1;
  if (kinds >= 4) score += 1;
  if (/(.)\1\1/.test(value)) score -= 1;
  const lower = value.toLowerCase();
  if (COMMON.some((word) => lower.includes(word))) score = Math.min(score, 1);
  if (new Set(value).size <= 2) score = 0;
  score = Math.max(0, Math.min(6, score));
  let level: PasswordStrengthResult["level"] = score <= 2 ? "weak" : score <= 4 ? "medium" : "strong";
  if (value.length < 8) level = "weak";
  if (level === "strong" && passed.length < rules.length) level = "medium";
  return { level, score, passed };
}
