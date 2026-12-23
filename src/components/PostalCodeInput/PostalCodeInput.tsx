"use client";
import { useRef, useState } from "react";
import type { ChangeEventHandler, FocusEventHandler } from "react";
import { Button } from "../Button";
import { Input } from "../Input";
import { cn } from "../../lib/cn";
import styles from "./PostalCodeInput.module.css";

import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
export interface PostalCodeAddress {
  postalCode: string;
  street: string;
  neighborhood: string;
  city: string;
  state: string;
}

export interface PostalCodeInputProps {
  value: string;
  /** Native change event. Pass this or `onValueChange`. */
  onChange?: ChangeEventHandler<HTMLInputElement>;
  /** Receives the formatted postal code (00000-000). `onChange` keeps receiving the native event. */
  onValueChange?: (value: string) => void;
  lookup: (postalCode: string) => Promise<PostalCodeAddress | null>;
  onAddressFound: (address: PostalCodeAddress) => void;
  name?: string;
  /** Visible name of the field. Default `"CEP"`. */
  label?: string;
  /** Help text under the field. */
  hint?: string;
  /** Marks the field as required in the form. */
  required?: boolean;
  /** Id of the input, for a `<label htmlFor>` or a link from an error summary. */
  id?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
  onBlur?: FocusEventHandler<HTMLInputElement>;
}

/** Consulta um CEP e devolve o endereço ao formulário consumidor. */
export function PostalCodeInput({
  value,
  onChange,
  onValueChange,
  lookup,
  onAddressFound,
  name = "postalCode",
  label = "CEP",
  hint,
  required,
  id,
  error,
  disabled,
  className,
  onBlur,
}: PostalCodeInputProps) {
  const m = useComponentMessages("postalCodeInput", enMessages.postalCodeInput);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const searching = useRef<string | null>(null);
  const lastFound = useRef<string | null>(null);

  async function search(rawValue = value) {
    const postalCode = rawValue.replace(/\D/g, "");
    if (postalCode.length !== 8) {
      setStatus("error");
      setMessage(m.invalid);
      return;
    }
    if (searching.current === postalCode || lastFound.current === postalCode) return;

    searching.current = postalCode;
    setStatus("loading");
    setMessage(m.searching);
    try {
      const address = await lookup(postalCode);
      if (!address) {
        setStatus("error");
        setMessage(m.notFound);
        return;
      }
      onAddressFound(address);
      lastFound.current = postalCode;
      setStatus("success");
      setMessage(m.found(address.city, address.state));
    } catch {
      setStatus("error");
      setMessage(m.failed);
    } finally {
      searching.current = null;
    }
  }

  return (
    <div className={cn(styles.root, className)}>
      <div className={styles.row}>
        <Input
          label={label}
          hint={hint}
          required={required}
          id={id}
          name={name}
          value={value}
          onChange={(event) => {
            event.currentTarget.value = event.currentTarget.value
              .replace(/\D/g, "")
              .slice(0, 8)
              .replace(/^(\d{5})(\d)/, "$1-$2");
            lastFound.current = null;
            setStatus("idle");
            setMessage("");
            onChange?.(event);
            onValueChange?.(event.currentTarget.value);
          }}
          onBlur={(event) => {
            onBlur?.(event);
            if (event.currentTarget.value.replace(/\D/g, "").length === 8) {
              void search(event.currentTarget.value);
            }
          }}
          placeholder="00000-000"
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={9}
          error={error}
          disabled={disabled || status === "loading"}
        />
        <Button
          type="button"
          size="sm"
          className={styles.button}
          loading={status === "loading"}
          loadingLabel={m.loading}
          disabled={disabled}
          onClick={() => void search()}
        >
          {m.search}
        </Button>
      </div>
      {message && !error && (
        <p className={cn(styles.status, status === "error" && styles.error)} role="status" aria-live="polite">
          {message}
        </p>
      )}
    </div>
  );
}
