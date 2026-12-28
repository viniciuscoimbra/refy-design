import type { Meta, StoryObj } from "@storybook/react";
import { CourseTrailBlock } from "../blocks/CourseTrailBlock";
// Estados do template course-01 que a vitrine não mostra: carregando, sem curso e concluído.
const meta = { id: "verification-education-states", title: "Verificação/Educação", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
export const Carregando: StoryObj = { render: () => <CourseTrailBlock state="loading" /> };
export const SemCurso: StoryObj = { render: () => <CourseTrailBlock state="empty" /> };
export const Concluido: StoryObj = { render: () => <CourseTrailBlock state="finished" /> };
