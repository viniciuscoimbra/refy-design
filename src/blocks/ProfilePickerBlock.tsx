"use client";
import { useState } from "react";
import { Avatar, Badge, Button, ThemeProvider } from "../index";
import { photos } from "./photos";
import styles from "./MediaBlocks.module.css";

// "Who is watching" screen of a streaming app, dark like the app, with large faces. The people are
// invented. Each profile is a button with the person's name; in edit mode the same buttons open the
// profile settings instead, and a pencil marks each face.
const profiles = [
  { id: "ana", name: "Ana", src: photos.personAna },
  { id: "bruno", name: "Bruno", src: photos.personBruno },
  { id: "clara", name: "Clara", src: photos.personClara },
  { id: "rafael", name: "Rafael", src: photos.profileRafael },
  { id: "dora", name: "Dora", src: photos.profileDora },
  { id: "kids", name: "Kids", kids: true },
];
const glyph = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export function ProfilePickerBlock() {
  const [editing, setEditing] = useState(false);
  const [chosen, setChosen] = useState<string | null>(null);
  const picked = profiles.find((profile) => profile.id === chosen);
  return (
    <ThemeProvider mode="dark" className={styles.app}>
      <div className={styles.profiles}>
        <h1 className={styles.profilesTitle}>{editing ? "Manage profiles" : "Who is watching?"}</h1>
        <ul className={styles.profileGrid}>
          {profiles.map((profile) => (
            <li key={profile.id}>
              <button type="button" className={styles.profile} aria-label={editing ? `Edit ${profile.name}` : undefined} onClick={() => setChosen(profile.id)}>
                <span className={styles.faceFrame}>
                  {profile.kids ? (
                    // The kids profile has its own picture: an initial changed with the language (K, C, N).
                    <span className={styles.kidsArt} aria-hidden="true">
                      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="24" cy="24" r="17" />
                        <path d="M17 28c2 3 4.5 4.5 7 4.5s5-1.5 7-4.5" />
                        <circle cx="18" cy="20" r="1.5" fill="currentColor" />
                        <circle cx="30" cy="20" r="1.5" fill="currentColor" />
                      </svg>
                    </span>
                  ) : (
                    <Avatar className={styles.face} size="xl" shape="square" src={profile.src} alt="" />
                  )}
                  {editing && <span className={styles.editMark}>{glyph("M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4")}</span>}
                </span>
                <span className={styles.profileName}>{profile.name}</span>
                {profile.kids && <Badge tone="success">For kids</Badge>}
              </button>
            </li>
          ))}
          <li>
            <button type="button" className={styles.profile} onClick={() => setChosen("new")}>
              <span className={styles.addAvatar}>{glyph("M12 5v14M5 12h14")}</span>
              <span className={styles.profileName}>Add profile</span>
            </button>
          </li>
        </ul>
        <p role="status" className={styles.meta}>
          {chosen === "new" ? "New profile: choose a name and a picture." : picked ? (editing ? `Editing ${picked.name}.` : `Loading ${picked.name}'s home.`) : ""}
        </p>
        <Button variant="secondary" size="lg" aria-pressed={editing} onClick={() => { setEditing((value) => !value); setChosen(null); }}>
          {editing ? "Done" : "Manage profiles"}
        </Button>
      </div>
    </ThemeProvider>
  );
}
