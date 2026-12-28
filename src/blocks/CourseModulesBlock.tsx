"use client";
import { useState } from "react";
import { Accordion, Badge, Item, PageHeader, ProgressBar } from "../index";
import styles from "./EducationBlocks.module.css";

// Course split in modules, each with its lessons. Titles and lengths are invented. Opening a lesson
// marks it done here, so the module and the course progress move with it.
const modules = [
  { id: "m1", title: "Module 1: Getting started", lessons: [["l1", "Welcome", "4 min"], ["l2", "Setting up", "9 min"], ["l3", "Your first page", "12 min"]] },
  { id: "m2", title: "Module 2: Layout", lessons: [["l4", "Boxes and space", "10 min"], ["l5", "Rows and columns", "14 min"], ["l6", "Small screens", "11 min"]] },
  { id: "m3", title: "Module 3: Forms", lessons: [["l7", "Fields and labels", "8 min"], ["l8", "Errors that help", "13 min"]] },
];
const total = modules.reduce((sum, m) => sum + m.lessons.length, 0);

export function CourseModulesBlock() {
  const [done, setDone] = useState<string[]>(["l1", "l2", "l3", "l4"]);
  const percent = Math.round((done.length / total) * 100);
  return (
    <div className={styles.page}>
      <PageHeader className={styles.header} eyebrow="Course" title="Build a web page" lead={`${done.length} of ${total} lessons done`} />
      <ProgressBar label="Course progress" value={percent} showValue />
      <Accordion
        type="multiple"
        defaultValue={["m2"]}
        items={modules.map((module) => {
          const finished = module.lessons.filter(([id]) => done.includes(id)).length;
          return {
            id: module.id,
            // The count sits on its own line under the name, so it never breaks in the middle.
            title: (
              <span className={styles.moduleTitle}>
                <span>{module.title}</span>{" "}
                <span className={styles.moduleCount}>{`${finished} of ${module.lessons.length} done`}</span>
              </span>
            ),
            content: (
              <div className={styles.stack}>
                <ProgressBar aria-label={`${module.title} progress`} size="sm" value={(finished / module.lessons.length) * 100} />
                <div className={styles.lessons}>
                  {module.lessons.map(([id, title, length]) => (
                    <Item
                      key={id}
                      variant="plain"
                      title={title}
                      description={length}
                      onClick={() => setDone((list) => (list.includes(id) ? list : [...list, id]))}
                      actions={done.includes(id) ? <Badge tone="success">Done</Badge> : <Badge tone="neutral">To do</Badge>}
                    />
                  ))}
                </div>
              </div>
            ),
          };
        })}
      />
    </div>
  );
}
