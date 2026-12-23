import type { Meta } from '@storybook/react';
import { Questionnaire } from './Questionnaire';
import { QuestionnaireExample } from '../../_demo/FoundationExamples';
export default {
  id: 'components-organisms-questionnaire',
  title: 'Components/Organisms/Questionnaire',
  component: Questionnaire,
  tags: ['autodocs'],
} satisfies Meta<typeof Questionnaire>;
export const Interativo = { name: "Interactive", render: () => <QuestionnaireExample /> };

const draftQuestions = [
  { id: "goal", title: "What do you want to fix first?", required: true, options: [{ value: "speed", label: "Speed" }, { value: "cost", label: "Cost" }] },
  { id: "team", title: "How many people use it?" },
  { id: "note", title: "Anything else?" },
];
/** Opens with the answers of a saved draft. */
export const Rascunho = {
  name: "Saved draft",
  render: () => <Questionnaire questions={draftQuestions} defaultValue={{ goal: "speed", team: "12" }} onSubmit={() => {}} />,
};
