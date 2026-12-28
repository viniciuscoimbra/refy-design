"use client";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  Button,
  Input,
  Checkbox,
  Callout,
  Card,
  CardHeader,
  ChoiceCard,
  ChoiceCardGroup,
  Textarea,
  WizardStepper,
  Badge,
  BrandLogo,
} from "../index";
import { photos } from "./photos";
import styles from "./blocks.module.css";
import page from "./SetupBlock.module.css";
export interface SetupConfiguration {
  name: string;
  description: string;
  access: "team" | "invite";
  notifications: boolean;
}
/**
 * Guided setup in three steps. `layout="page"` puts it on a full page with the product beside it,
 * as the template shows; the default is the bare flow, for a page that already has its frame.
 */
export function SetupBlock({
  onComplete,
  onConfigured,
  layout = "inline",
}: {
  onComplete?: (name: string) => void;
  onConfigured?: (configuration: SetupConfiguration) => void;
  layout?: "inline" | "page";
} = {}) {
  const [completed, setCompleted] = useState(false);
  const [step, setStep] = useState("space");
  const heading = useRef<HTMLSpanElement>(null);
  const previousStep = useRef(step);
  useEffect(() => {
    if (previousStep.current !== step) heading.current?.focus();
    previousStep.current = step;
  }, [step]);
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState("");
  const [description, setDescription] = useState("");
  const [access, setAccess] = useState<"team" | "invite">("team");
  const [alerts, setAlerts] = useState(true);
  const steps = [
    { id: "space", label: "Your space" },
    { id: "preferences", label: "Preferences" },
    { id: "review", label: "Review" },
  ];
  const frame = (flow: ReactNode) =>
    layout === "page" ? (
      <div className={page.page}>
        <aside className={page.aside}>
          <BrandLogo brand="refy" size="md" symbol />
          <div>
            <h2 className={page.pitch}>Everything your team builds, in one place.</h2>
            <ul className={page.points}>
              <li>Projects, references and deliveries side by side</li>
              <li>Each person sees what changed since the last visit</li>
              <li>Invite people now or after the setup</li>
            </ul>
          </div>
          <img className={page.photo} src={photos.homeStudio} alt="Bright studio with a sofa, plants and a work table" />
        </aside>
        <main className={page.main}>{flow}</main>
      </div>
    ) : (
      flow
    );
  if (completed)
    return frame(
      <section className={styles.setup}>
        <Callout title="Space set up">
          {name} is ready. Invite your team from the settings.
        </Callout>
        <Button
          onClick={() => {
            setCompleted(false);
            setStep("space");
          }}
        >
          Review setup
        </Button>
      </section>,
    );
  return frame(
    <section className={styles.setup} aria-label="Setup page">
      <WizardStepper
        label="Set up space"
        steps={steps}
        current={step}
        onStepChange={setStep}
        onBack={
          step !== "space"
            ? () => setStep(step === "review" ? "preferences" : "space")
            : undefined
        }
      />
      <div className={styles.flowHeading}>
        <h1>A space for your team</h1>
        <p>Three steps and your team can start.</p>
      </div>
      <Card padding="lg">
        <CardHeader
          title={
            <span ref={heading} tabIndex={-1}>
              {steps.find((item) => item.id === step)!.label}
            </span>
          }
        />
        <form
          className={styles.form}
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim().length < 2) {
              setNameError("Enter at least two characters.");
              setStep("space");
              return;
            }
            if (step === "review") {
              setCompleted(true);
              onComplete?.(name.trim());
              onConfigured?.({
                name: name.trim(),
                description: description.trim(),
                access,
                notifications: alerts,
              });
            } else setStep(step === "space" ? "preferences" : "review");
          }}
        >
          {step === "space" && (
            <>
              <Input
                label="Space name"
                placeholder="Aurora Studio"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setNameError("");
                }}
                error={nameError}
                required
                minLength={2}
                block
              />
              <Textarea
                label="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What will your team organize here?"
                block
              />
            </>
          )}
          {step === "preferences" && (
            <>
              <ChoiceCardGroup
                label="Who can access?"
                columns={1}
                value={access}
                onChange={(value) =>
                  setAccess(value === "invite" ? "invite" : "team")
                }
              >
                <ChoiceCard
                  value="team"
                  title="The whole team"
                  description="Members collaborate on the same projects."
                />
                <ChoiceCard
                  value="invite"
                  title="Invited only"
                  description="Share each project with specific people."
                />
              </ChoiceCardGroup>
              <Checkbox
                label="Get notified about new deliveries"
                checked={alerts}
                onChange={(e) => setAlerts(e.target.checked)}
              />
            </>
          )}
          {step === "review" && (
            <>
              <dl className={styles.summary}>
                <dt>Space</dt>
                <dd>{name}</dd>
                <dt>Description</dt>
                <dd>{description || "No description"}</dd>
                <dt>Access</dt>
                <dd>
                  {access === "team" ? "The whole team" : "Invited only"}
                </dd>
                <dt>Notifications</dt>
                <dd>
                  <Badge tone={alerts ? "success" : "neutral"}>
                    {alerts ? "On" : "Off"}
                  </Badge>
                </dd>
              </dl>
              <Callout title="Ready to create">
                You can change any of this later in the settings.
              </Callout>
            </>
          )}
          <Button variant="primary" type="submit">
            {step === "review" ? "Create space and open the app" : "Continue"}
          </Button>
        </form>
      </Card>
    </section>,
  );
}
