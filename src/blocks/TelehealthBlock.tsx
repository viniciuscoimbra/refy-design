"use client";
import { useEffect, useRef, useState } from "react";
import { Avatar, Button, Callout, Card, EmptyState, KeyValueList, VideoCall } from "../index";
import type { VideoCallParticipant } from "../index";
import { photos } from "./photos";
import styles from "./TelehealthBlock.module.css";

// Video consultation: check camera and microphone, wait for the clinician, talk, and see the summary.
// No video here: a tile without `stream` or `video` shows the initials. In the app, pass
// the MediaStream of the call SDK in `stream` (web) or its video element in `video`. The template never
// opens the camera: it reads what the browser already knows (permission and devices), where the app
// would call getUserMedia.
type Stage = "check" | "waiting" | "call" | "ended";
type Permission = "ask" | "granted" | "denied" | "noCamera";

export function TelehealthBlock() {
  const [stage, setStage] = useState<Stage>("check");
  const [permission, setPermission] = useState<Permission>("ask");
  const [micOn, setMicOn] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [reconnecting, setReconnecting] = useState(false);
  const summaryRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (stage === "ended") summaryRef.current?.focus();
  }, [stage]);
  // In the app the clinician's side opens the call; here she joins a few seconds after you arrive.
  useEffect(() => {
    if (stage !== "waiting") return;
    const timer = window.setTimeout(() => setStage("call"), 4000);
    return () => window.clearTimeout(timer);
  }, [stage]);
  // The connection drop is the browser's own: offline shows the reconnecting state, online clears it.
  useEffect(() => {
    if (stage !== "call") return;
    const drop = () => setReconnecting(true);
    const back = () => setReconnecting(false);
    window.addEventListener("offline", drop);
    window.addEventListener("online", back);
    return () => {
      window.removeEventListener("offline", drop);
      window.removeEventListener("online", back);
    };
  }, [stage]);

  const hasCamera = permission !== "noCamera";
  const me: VideoCallParticipant = {
    id: "me",
    name: "Rui Tavares",
    isSelf: true,
    cameraOff: !hasCamera || permission !== "granted",
    // A photo stands in for the camera feed: the real app passes the element of its call SDK.
    video: hasCamera && permission === "granted" && cameraOn ? <img className={styles.feed} src={photos.personBruno} alt="" /> : undefined,
  };
  const clinician: VideoCallParticipant = { id: "dr", name: "Dr. Clara Mendes", video: <img className={styles.feed} src={photos.personClara} alt="" /> };

  const allow = async () => {
    const state = await navigator.permissions
      ?.query({ name: "camera" as PermissionName })
      .then((status) => status.state)
      .catch(() => "prompt");
    const devices = (await navigator.mediaDevices?.enumerateDevices().catch(() => [])) ?? [];
    const outcome: Permission = state === "denied" ? "denied" : devices.length > 0 && !devices.some((device) => device.kind === "videoinput") ? "noCamera" : "granted";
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
      <header className={styles.header}>
        <p className={styles.eyebrow}>Video consultation · Today, 3:30 pm</p>
        <h1 className={styles.title}>Dr. Clara Mendes, family medicine</h1>
      </header>
      <div className={styles.main}>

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
              />
            }
          />
        )}

        {stage === "call" && (
          <VideoCall {...call} state={reconnecting ? "reconnecting" : "inCall"} participants={[clinician, me]} />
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
      </div>

      <aside className={styles.aside}>
        <Card padding="md" className={styles.clinician}>
          <div className={styles.who}>
            <Avatar size="lg" src={photos.personClara} alt="" initials="CM" />
            <div>
              <p className={styles.name}>Dr. Clara Mendes</p>
              <p className={styles.eyebrow}>Family medicine · 12 years</p>
            </div>
          </div>
          <KeyValueList
            title="Your appointment"
            items={[
              { id: "when", label: "When", value: "Today, 3:30 pm" },
              { id: "length", label: "Length", value: "Up to 20 min" },
              { id: "reason", label: "Reason", value: "Blood pressure follow-up" },
            ]}
          />
        </Card>
        <Card padding="md" className={styles.prep}>
          <h2 className={styles.prepTitle}>Have at hand</h2>
          <ul className={styles.prepList}>
            <li>Your last blood pressure readings</li>
            <li>The names of the medicines you take</li>
            <li>A quiet room with light in front of you</li>
          </ul>
        </Card>
      </aside>

    </div>
  );
}
