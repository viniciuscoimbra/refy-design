"use client";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { Button, Callout, Card, EmptyState, KeyValueList, Segmented, VideoCall } from "../index";
import type { VideoCallParticipant } from "../index";
import styles from "./TelehealthBlock.module.css";

// Video consultation: check camera and microphone, wait for the clinician, talk, and see the summary.
// The video here is simulated with the theme colors; in the app, pass the MediaStream of the call SDK
// in `stream` (web) or its video element in `video`. Never ask for the real camera in a demo.
type Stage = "check" | "waiting" | "call" | "ended";
type Permission = "ask" | "granted" | "denied" | "noCamera";
type Outcome = "granted" | "denied" | "noCamera";

const fake = (tone: "primary" | "info"): CSSProperties => ({
  width: "100%",
  height: "100%",
  background: "linear-gradient(135deg, var(--" + tone + "), color-mix(in srgb, var(--" + tone + ") 35%, var(--surface)))",
});

export function TelehealthBlock() {
  const [stage, setStage] = useState<Stage>("check");
  const [permission, setPermission] = useState<Permission>("ask");
  const [outcome, setOutcome] = useState<Outcome>("granted");
  const [micOn, setMicOn] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [reconnecting, setReconnecting] = useState(false);
  const summaryRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (stage === "ended") summaryRef.current?.focus();
  }, [stage]);

  const hasCamera = permission !== "noCamera";
  const me: VideoCallParticipant = {
    id: "me",
    name: "Rui Tavares",
    isSelf: true,
    cameraOff: !hasCamera || permission !== "granted",
    video: hasCamera ? <div style={fake("primary")} /> : undefined,
  };
  const clinician: VideoCallParticipant = { id: "dr", name: "Dr. Clara Mendes", video: <div style={fake("info")} /> };

  const allow = () => {
    setPermission(outcome);
    setMicOn(outcome !== "denied");
    setCameraOn(outcome === "granted");
  };
  const restart = () => {
    setStage("check");
    setPermission("ask");
    setReconnecting(false);
  };
  const ready = permission === "granted" || permission === "noCamera";
  // Sem permissão, os botões não ligam nada: o navegador ainda não deu acesso.
  const call = {
    micOn,
    cameraOn,
    onToggleMic: (on: boolean) => setMicOn(on && ready),
    onToggleCamera: (on: boolean) => setCameraOn(on && hasCamera && permission === "granted"),
    onLeave: () => setStage("ended"),
  };

  return (
    <div className={styles.page}>
      <Card padding="md" className={styles.card}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Video consultation · Today, 3:30 pm</p>
          <h1 className={styles.title}>Dr. Clara Mendes, family medicine</h1>
        </header>

        {stage === "check" && (
          <>
            <VideoCall {...call} state="preview" label="Camera preview" participants={[me]} />
            {permission === "ask" && (
              <Callout tone="info" title="Camera and microphone">
                Your browser will ask to use the camera and microphone. Choose Allow so the clinician can see and hear you.
              </Callout>
            )}
            {permission === "denied" && (
              <Callout tone="danger" title="Camera and microphone are blocked" role="alert">
                Open the site settings in your browser (the icon next to the address), set Camera and Microphone to Allow, and press Try again.
              </Callout>
            )}
            {permission === "noCamera" && (
              <Callout tone="warn" title="No camera found" role="status">
                You can join with audio only. To be seen, connect a camera and check again.
              </Callout>
            )}
            <div className={styles.actions}>
              {permission === "ask" && <Button variant="primary" onClick={allow}>Allow camera and microphone</Button>}
              {permission === "denied" && <Button variant="primary" onClick={allow}>Try again</Button>}
              {ready && <Button variant="primary" onClick={() => setStage("waiting")}>Join the waiting area</Button>}
              {permission === "noCamera" && <Button variant="ghost" onClick={allow}>Check again</Button>}
            </div>
          </>
        )}

        {stage === "waiting" && (
          <VideoCall
            {...call}
            state="waiting"
            participants={[me]}
            onLeave={restart}
            waitingMessage={
              <EmptyState
                title="Dr. Clara Mendes will join soon"
                message="Stay on this page. If the clinician is running late, you keep your place."
                action={<Button variant="secondary" size="sm" onClick={() => setStage("call")}>Start the call (demo)</Button>}
              />
            }
          />
        )}

        {stage === "call" && (
          <>
            <VideoCall {...call} state={reconnecting ? "reconnecting" : "inCall"} participants={[clinician, me]} />
            <Button variant="ghost" size="sm" onClick={() => setReconnecting((r) => !r)}>
              {reconnecting ? "Bring the connection back (demo)" : "Drop the connection (demo)"}
            </Button>
          </>
        )}

        {stage === "ended" && (
          <VideoCall
            {...call}
            state="ended"
            participants={[clinician, me]}
            endedMessage={
              <div className={styles.summary}>
                <h2 ref={summaryRef} tabIndex={-1} className={styles.subtitle}>Consultation ended</h2>
                <KeyValueList
                  title="Summary"
                  items={[
                    { id: "clinician", label: "Clinician", value: "Dr. Clara Mendes" },
                    { id: "length", label: "Length", value: "14 min" },
                    { id: "next", label: "Next step", value: "Blood test, then a follow-up in 30 days" },
                    { id: "notes", label: "Notes", value: "Sent to your email" },
                  ]}
                />
                <div className={styles.actions}>
                  <Button variant="secondary" onClick={restart}>Back to the start</Button>
                </div>
              </div>
            }
          />
        )}
      </Card>

      {stage === "check" && permission !== "granted" && (
        <div className={styles.demo}>
          <Segmented
            label="Demo: what the browser answers"
            value={outcome}
            onChange={(value) => setOutcome(value as Outcome)}
            options={[
              { value: "granted", label: "Allowed" },
              { value: "denied", label: "Blocked" },
              { value: "noCamera", label: "No camera" },
            ]}
          />
        </div>
      )}
    </div>
  );
}
