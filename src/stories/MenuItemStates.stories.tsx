import type { Meta, StoryObj } from "@storybook/react";
import { MenuItemBlock } from "../blocks/MenuItemBlock";
// Estados do template menu-item-01 que a vitrine não mostra: carregando e esgotado.
const meta = { id: "verification-menu-item-states", title: "Verificação/Item com adicionais", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
export const Carregando: StoryObj = { render: () => <MenuItemBlock state="loading" /> };
export const Esgotado: StoryObj = { render: () => <MenuItemBlock state="soldOut" /> };
