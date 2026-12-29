"use client";
import { Avatar, Topbar } from "../index";
import { photos } from "./photos";
import styles from "./ELearningBlocks.module.css";

// The bar of the online school, shared by My courses and the student area: the school name, the
// two places a student goes (their courses and the catalog) and their account. The school is
// invented; its name is plain text, not a logo.
export function SchoolBar({ current }: { current: "courses" | "catalog" }) {
  return (
    <Topbar
      className={styles.schoolBar}
      composition="tabs"
      logo={<span className={styles.schoolName}>Clay School</span>}
      tabs={[
        { id: "courses", label: "My courses" },
        { id: "catalog", label: "Catalog" },
      ]}
      tabValue={current}
      actions={<Avatar src={photos.personLia} alt="Lia, your account" size="sm" />}
    />
  );
}
