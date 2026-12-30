import type { Meta, StoryObj } from "@storybook/react";
import { StreamingHomeBlock } from "../blocks/StreamingHomeBlock";
// Estados do template streaming-home-01 que a vitrine não mostra: carregando e sem títulos.
const meta = { id: "verification-media-states", title: "Verificação/Mídia", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
export const Carregando: StoryObj = { render: () => <StreamingHomeBlock state="loading" /> };
export const SemTitulos: StoryObj = { render: () => <StreamingHomeBlock state="empty" /> };
