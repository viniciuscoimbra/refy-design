// Contrato de props do Switch: o que a web e o nativo implementam igual.
// `onValueChange` é o mesmo nos dois. O `onChange` do input (web) e o `onCheckedChange` (nativo, antigo) seguem aceitos.
import type { ReactNode } from "react";

/** Props for the Switch control. */
export interface SwitchCoreProps {
  label?: ReactNode;
  /** Same as `label`: `<Switch>Gluten free</Switch>`. `label` wins when both are given. */
  children?: ReactNode;
  icon?: ReactNode;
  appearance?: "plain" | "control";
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  /** Receives the new state, on the web and on mobile. On mobile the old `onCheckedChange` keeps working, and with both only it runs. */
  onValueChange?: (checked: boolean) => void;
}
