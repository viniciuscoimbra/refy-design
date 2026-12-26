import type { Meta, StoryObj } from "@storybook/react";
import { LabResultsBlock } from "../blocks/LabResultsBlock";
// Estados do template lab-results-01 que a vitrine não mostra (carregando e sem resultados), e a tela
// normal fora da vitrine, para medir RTL e 320 px sem o quadro da prévia.
const meta = { id: "verification-lab-results-states", title: "Verificação/Resultado de exame", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
export const Carregando: StoryObj = { render: () => <LabResultsBlock state="loading" /> };
export const SemResultados: StoryObj = { render: () => <LabResultsBlock state="empty" /> };
export const Resultados: StoryObj = { render: () => <LabResultsBlock /> };
