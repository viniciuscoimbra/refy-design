import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { LessonPath } from "./LessonPath";
import type { LessonUnit } from "./LessonPath";

const units: LessonUnit[] = [
  {
    id: "u1",
    title: "Unit 1: Order at a café",
    description: "Greet, ask for the menu and pay",
    action: { label: "Guidebook", href: "#guidebook" },
    steps: [
      { id: "s1", label: "Greetings", kind: "lesson", status: "done", level: "Mastered" },
      { id: "s2", label: "The menu", kind: "lesson", status: "done", level: "Proficient" },
      { id: "s3", label: "Review", kind: "practice", status: "done", level: "Familiar" },
      { id: "s4", label: "Paying", kind: "lesson", status: "current", level: "Attempted" },
      { id: "s5", label: "At the counter", kind: "story", status: "available" },
      { id: "s6", label: "Unit test", kind: "test", status: "locked" },
    ],
  },
  {
    id: "u2",
    title: "Unit 2: Find your way",
    description: "Ask for directions and read signs",
    steps: [
      { id: "s7", label: "Left and right", kind: "lesson", status: "locked" },
      { id: "s8", label: "Street signs", kind: "lesson", status: "locked" },
      { id: "s9", label: "Lost in town", kind: "story", status: "locked" },
      { id: "s10", label: "Unit test", kind: "test", status: "locked" },
    ],
  },
];

const meta = {
  id: "components-organisms-lessonpath",
  title: "Components/Organisms/LessonPath",
  component: LessonPath,
  tags: ["autodocs"],
  argTypes: { layout: { control: "inline-radio", options: ["path", "list"] } },
  decorators: [(Story) => <div style={{ width: "min(100%, 420px)", marginInline: "auto" }}><Story /></div>],
} satisfies Meta<typeof LessonPath>;
export default meta;
type Story = StoryObj<typeof LessonPath>;

/** Trail with two units: three steps done, the current one marked, the next open and the test locked. */
export const Padrao: Story = {
  name: "Default",
  args: { units },
};

/** The same course as a list, with the status and the mastery level of each step. */
export const Lista: Story = {
  name: "List",
  args: { units, layout: "list" },
};

/** Controlled: choosing a step that is not locked moves `current`, a done step included. */
export const Controlado: Story = {
  name: "Controlled",
  render: () => {
    const [current, setCurrent] = useState("s4");
    return (
      <div style={{ display: "grid", gap: 12 }}>
        <span>Open step: {current}</span>
        <LessonPath units={units} current={current} onStepSelect={(step) => setCurrent(step.id)} />
      </div>
    );
  },
};
