import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Input } from "../Input/Input";
import { PasswordInput } from "./PasswordInput";
import type { PasswordRule } from "./PasswordInput";

const rules: PasswordRule[] = [
  { id: "length", label: "At least 8 characters", test: (v) => v.length >= 8 },
  { id: "upper", label: "One uppercase letter", test: (v) => /[A-Z]/.test(v) },
  { id: "number", label: "One number", test: (v) => /[0-9]/.test(v) },
  { id: "symbol", label: "One symbol", test: (v) => /[^A-Za-z0-9]/.test(v) },
];

const meta = {
  id: "components-molecules-passwordinput",
  title: "Components/Molecules/PasswordInput",
  component: PasswordInput,
  tags: ["autodocs"],
  args: { label: "Password" },
} satisfies Meta<typeof PasswordInput>;
export default meta;
type Story = StoryObj<typeof PasswordInput>;

export const Padrao: Story = { name: "Default" };
export const NovaSenha: Story = {
  name: "New password",
  render: () => {
    const [value, setValue] = useState("");
    return (
      <div style={{ display: "grid", gap: "var(--space-2)", maxWidth: 360 }}>
        <PasswordInput label="New password" value={value} onChange={setValue} showStrength rules={rules} />
        <p style={{ margin: 0 }}>Length: {value.length}</p>
      </div>
    );
  },
};
export const SoForca: Story = { name: "Strength only", args: { label: "Choose a password", showStrength: true, defaultValue: "sunny-Harbor-42" } };
export const Entrar: Story = {
  name: "Sign in",
  render: () => (
    <form style={{ display: "grid", gap: "var(--space-3)", maxWidth: 360 }} onSubmit={(event) => event.preventDefault()}>
      <Input label="Email" type="email" autoComplete="username" defaultValue="ana@example.com" />
      <PasswordInput label="Password" hint="Use the password you created when signing up." />
    </form>
  ),
};
export const Estados: Story = {
  name: "States",
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-4)", maxWidth: 360 }}>
      <PasswordInput label="Current password" defaultValue="secret" error="Wrong password. Try again or reset it." />
      <PasswordInput label="Locked" defaultValue="secret" disabled />
    </div>
  ),
};

/** Rules in plain text: a text in `rules` shows as a requirement with a dash, never with the check, because only a rule object with `test` can be checked as the person types. Use text for what the server checks, such as a password used before. `block` makes the field take the whole width. */
export const RegrasEmTexto: Story = {
  name: "Rules in plain text",
  render: () => (
    <PasswordInput
      label="New password"
      block
      showStrength
      defaultValue="Harbor-2027"
      rules={[rules[0], rules[2], "Different from your last three passwords"]}
    />
  ),
};
