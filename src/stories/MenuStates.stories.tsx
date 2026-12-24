import type { Meta, StoryObj } from "@storybook/react";
import { MenuBlock } from "../blocks/MenuBlock";
// Estados do template menu-01 que a vitrine não mostra: loja fechada e carregando.
const meta = { id: "verification-menu-states", title: "Verificação/Cardápio", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
export const Fechada: StoryObj = { render: () => <MenuBlock state="closed" /> };
export const Carregando: StoryObj = { render: () => <MenuBlock state="loading" /> };
