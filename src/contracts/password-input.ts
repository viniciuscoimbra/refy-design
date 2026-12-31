// PasswordInput (curadoria lote 2): senha com mostrar e ocultar e medidor de força, como em Stripe,
// Polaris e Mantine.

/** Strength of a password: "empty" before anything is typed. */
export type PasswordStrengthLevel = "empty" | "weak" | "medium" | "strong";

/** One requirement listed under the field, e.g. "At least 8 characters". */
export interface PasswordRule {
  /** Unique id of the rule. */
  id: string;
  /** Text shown in the list. */
  label: string;
  /** Returns `true` when the password meets the rule. */
  test: (value: string) => boolean;
}

/** Result of `passwordStrength`. */
export interface PasswordStrengthResult {
  /** "empty", "weak", "medium" or "strong". */
  level: PasswordStrengthLevel;
  /** Points from 0 to 6: length, kinds of characters, minus repeats and common passwords. */
  score: number;
  /** Ids of the rules the password meets. */
  passed: string[];
}

/** Props for the PasswordInput component. */
export interface PasswordInputCoreProps {
  /** Visible label above the field, also its accessible name. E.g. "Password". */
  label: string;
  /** Hides `label` from the screen and keeps it for screen readers. */
  hideLabel?: boolean;
  /** Controlled value. */
  value?: string;
  /** Initial value (uncontrolled). Default "". */
  defaultValue?: string;
  /** Called with the new value on each key. */
  onChange?: (value: string) => void;
  /** The same as `onChange`, with the name Input, Select and Switch use for the value. */
  onValueChange?: (value: string) => void;
  /** Text below the field. */
  hint?: string;
  /** Error below the field; colors the border. */
  error?: string;
  /** Turns off the field and the eye button. */
  disabled?: boolean;
  /** Shows the strength meter (weak, medium, strong). Use it when creating a password. */
  showStrength?: boolean;
  /** Requirements listed under the field. A rule object is marked as met or not while typing; a plain text is shown as a requirement without the mark, because only a `test` can check it. */
  rules?: Array<PasswordRule | string>;
  /** Takes the full width of the container, like Input. Default true. */
  block?: boolean;
  /** Browser and password manager hint. Default "current-password"; "new-password" with `showStrength`. */
  autoComplete?: "current-password" | "new-password";
}
