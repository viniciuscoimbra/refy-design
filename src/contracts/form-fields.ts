// Contratos dos campos compostos (PhoneInput, PostalCodeInput, HelpField). O texto digitado sai
// por `onValueChange` nos dois; o evento do DOM (web) e o `onChangeText` (nativo) seguem aceitos.
// O PostalCodeInput fica fora desta mudança: o nativo exige `onChangeText` (campo controlado sem
// retorno trava) e não tem `onValueChange`.
import type { ReactNode } from "react";

export interface PhoneCountry {
  code: string;
  name: string;
  callingCode: string;
  flag: string;
}

/** Props for the PhoneInput field. */
export interface PhoneInputCoreProps {
  label?: string;
  hint?: string;
  error?: string;
  country?: string;
  countries?: PhoneCountry[];
  onCountryChange?: (country: PhoneCountry) => void;
  /** Receives the typed number, on the web and on mobile. With `country="BR"` it comes masked, such as (31) 99999-8888; on mobile the field shows the mask only when it is controlled by `value`, and with `onChangeText` too only `onChangeText` runs. */
  onValueChange?: (value: string) => void;
}

export interface PostalCodeAddress {
  postalCode: string;
  street: string;
  neighborhood: string;
  city: string;
  state: string;
}

/** Props for the PostalCodeInput field. */
export interface PostalCodeInputCoreProps {
  value: string;
  lookup: (postalCode: string) => Promise<PostalCodeAddress | null>;
  onAddressFound: (address: PostalCodeAddress) => void;
  name?: string;
  /** Nome visível do campo. Padrão `"CEP"`. */
  label?: string;
  /** Texto de ajuda embaixo do campo. */
  hint?: string;
  /** Marca o campo como obrigatório no formulário. */
  required?: boolean;
  error?: string;
  disabled?: boolean;
}

/** Props for the HelpField form-row wrapper. `htmlFor` é do DOM e fica só na web. */
export interface HelpFieldCoreProps {
  label: string;
  helpText: string;
  children: ReactNode;
  onLearnMore?: () => void;
  learnMoreLabel?: string;
  side?: "top" | "bottom" | "left" | "right";
}
