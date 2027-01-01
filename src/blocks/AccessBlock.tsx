"use client";
import { useEffect, useRef, useState } from "react";
import {
  BrandLogo,
  Button,
  Callout,
  Checkbox,
  OAuthButton,
  oauthProviders,
  type OAuthProvider,
  Input,
  Otp,
} from "../index";
import styles from "./blocks.module.css";
export interface AccessIdentity {
  name: string;
  email: string;
}

export type AccessScreen =
  "login" | "recover" | "otp" | "reset" | "signup" | "success";
export function AccessBlock({
  onEnter,
  onSetup,
  screen,
  onScreenChange,
  initialScreen = "login",
  providers = ["google"],
}: {
  providers?: readonly OAuthProvider[];
  onEnter?: (identity: AccessIdentity) => void;
  onSetup?: (identity: AccessIdentity) => void;
  screen?: AccessScreen;
  initialScreen?: AccessScreen;
  onScreenChange?: (screen: AccessScreen) => void;
} = {}) {
  const [internalStep, setStep] = useState<AccessScreen>(initialScreen);
  const step = screen ?? internalStep;
  const heading = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef(step);
  useEffect(() => {
    if (previousStep.current !== step && step !== "otp")
      heading.current?.focus();
    previousStep.current = step;
  }, [step]);
  const [purpose, setPurpose] = useState<"login" | "recover" | "signup">(
    "login",
  );
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [name, setName] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const identity = {
    name: name.trim() || "Sample Person",
    email: email.trim(),
  };
  const [visible, setVisible] = useState(false),
    [code, setCode] = useState(""),
    [error, setError] = useState(""),
    [message, setMessage] = useState("");
  const changeStep = (next: typeof step) => {
    setStep(next);
    onScreenChange?.(next);
    setError("");
    setMessage("");
    setCode("");
    setPassword("");
    setConfirmation("");
  };
  const finish = () => {
    if (onEnter) onEnter(identity);
    else changeStep("success");
  };
  const headings = {
    login: "Sign in to your space",
    recover: "Recover access",
    otp: "Check your email",
    reset: "Create a new password",
    signup: "Create your account",
    success: "You are signed in",
  };
  return (
    <section
      className={styles.access}
      aria-label={onEnter ? "Sign-in page" : "Sign in"}
    >
      <BrandLogo brand="refy" size="lg" symbol />
      <header>
        <h1 ref={heading} tabIndex={-1}>
          {headings[step]}
        </h1>
        <p className={styles.meta}>
          {/* Each step says what to do here; a slogan under every title told the anxious person nothing. */}
          {step === "otp"
            ? `We sent a 6-digit code to ${email || "you@company.com"}.`
            : step === "recover"
              ? "Enter the email of your account. We send a 6-digit code to reset the password."
              : step === "reset"
                ? "Use at least 8 characters. You sign in with it next."
                : step === "signup"
                  ? "Your name, your email and a password of at least 8 characters."
                  : step === "success"
                    ? "Your space is open."
                    : "Sign in with the email and password of your account."}
        </p>
      </header>
      {step === "success" ? (
        <>
          <Callout tone="success" title="Signed in">
            Signed in as {email}.
          </Callout>
          <Button onClick={() => changeStep("login")}>Back to sign-in</Button>
        </>
      ) : (
        <form
          className={styles.form}
          onSubmit={(event) => {
            event.preventDefault();
            setError("");
            if (step === "recover") {
              setPurpose("recover");
              setMessage(
                `If ${email} has an account, a code to reset the password is on its way.`,
              );
              return;
            }
            if (step === "signup") {
              setPurpose("signup");
              changeStep("otp");
              return;
            }
            if (step === "otp") {
              // Any 6 digits pass in the template, so whoever tries it reaches the next step; 000000
              // shows the error a wrong code gets.
              if (!/^\d{6}$/.test(code) || code === "000000") {
                setError("This code does not match the one we sent.");
                return;
              }
              if (purpose === "recover") changeStep("reset");
              else if (purpose === "signup" && onSetup) onSetup(identity);
              else finish();
              return;
            }
            if (step === "reset") {
              if (password !== confirmation) {
                setError("The passwords must match.");
                return;
              }
              changeStep("login");
              setMessage(
                "Password changed. Sign in with the new one.",
              );
              return;
            }
            finish();
          }}
        >
          {step === "signup" && (
            <Input
              label="Your name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              autoComplete="off"
              block
            />
          )}
          {["login", "recover", "signup"].includes(step) && (
            <Input
              label="Email"
              type="email"
              required
              autoComplete="off"
              placeholder="you@company.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              block
            />
          )}
          {["login", "signup", "reset"].includes(step) && (
            <>
              <Input
                label={
                  step === "reset"
                    ? "New password"
                    : "Password"
                }
                type={visible ? "text" : "password"}
                required
                minLength={onEnter || step !== "login" ? 8 : 6}
                autoComplete="off"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                block
              />
              <Checkbox
                label="Show password"
                checked={visible}
                onChange={(event) => setVisible(event.target.checked)}
              />
            </>
          )}
          {step === "reset" && (
            <Input
              label="Confirm new password"
              type={visible ? "text" : "password"}
              value={confirmation}
              onChange={(event) => {
                setConfirmation(event.target.value);
                setError("");
              }}
              required
              minLength={8}
              autoComplete="off"
              block
              error={error}
            />
          )}
          {step === "otp" && (
            <Otp
              label="Verification code"
              value={code}
              onChange={setCode}
              error={error}
              autoFocus
            />
          )}
          <Button variant="primary" type="submit" block>
            {step === "login"
              ? "Sign in"
              : step === "recover"
                ? "Send code"
                : step === "otp"
                  ? "Verify code"
                  : step === "reset"
                    ? "Save new password"
                    : "Create account"}
          </Button>
          {/* The result of a step is announced: the region is on the page before the message arrives. */}
          <div role="status" className={styles.status}>
          {message && (
            <Callout
              title={
                step === "recover"
                  ? "Check your email"
                  : step === "otp"
                    ? "New code sent"
                    : "Sign in"
              }
            >
              {message}
            </Callout>
          )}
          </div>
          {step === "recover" && message && (
            <Button type="button" onClick={() => changeStep("otp")}>
              Enter the code
            </Button>
          )}
          {step === "otp" && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setCode("");
                setError("");
                setMessage(
                  `A new code is on its way to ${email || "you@company.com"}.`,
                );
              }}
            >
              Send a new code
            </Button>
          )}
          {step === "login" ? (
            <>
              <Button
                type="button"
                variant="ghost"
                onClick={() => changeStep("recover")}
              >
                I forgot my password
              </Button>
              <Button
                type="button"
                onClick={() => {
                  if (!email.includes("@")) {
                    setMessage(
                      "Enter your email to continue with a code.",
                    );
                    return;
                  }
                  setPurpose("login");
                  changeStep("otp");
                }}
              >
                Sign in with a code
              </Button>
              {providers.map((provider) => (
                <OAuthButton
                  key={provider}
                  provider={provider}
                  type="button"
                  onClick={() =>
                    setMessage(
                      `${oauthProviders[provider]} opens its own sign-in window in your app.`,
                    )
                  }
                />
              ))}
              <p className={styles.meta}>
                First time here?{" "}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => changeStep("signup")}
                >
                  Create account
                </Button>
              </p>
              {onSetup && (
                <Button type="button" onClick={() => onSetup(identity)}>
                  Set up a new space
                </Button>
              )}
            </>
          ) : (
            <Button
              type="button"
              variant="ghost"
              onClick={() => changeStep("login")}
            >
              Back to sign-in
            </Button>
          )}
        </form>
      )}
    </section>
  );
}
