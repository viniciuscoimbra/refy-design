import type { Meta, StoryObj } from "@storybook/react";
import { MyCoursesBlock } from "../blocks/MyCoursesBlock";
// Estados do template course-01 (Meus cursos) que a vitrine não mostra: carregando e sem curso.
const meta = { id: "verification-education-states", title: "Verificação/Educação", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
export const Carregando: StoryObj = { render: () => <MyCoursesBlock state="loading" /> };
export const SemCurso: StoryObj = { render: () => <MyCoursesBlock state="empty" /> };
