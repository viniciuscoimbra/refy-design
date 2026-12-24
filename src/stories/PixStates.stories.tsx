import type { Meta, StoryObj } from "@storybook/react";
import { PixBlock } from "../blocks/PixBlock";
import { PixReceiptBlock } from "../blocks/PixReceiptBlock";
// Respostas do banco e estados do comprovante que a vitrine não mostra.
const meta = { id: "verification-pix-states", title: "Verificação/Pix", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
export const ChaveIndisponivel: StoryObj = { render: () => <PixBlock scenario="unavailable" /> };
export const FalhaDeComunicacao: StoryObj = { render: () => <PixBlock scenario="communication" /> };
export const Bloqueado: StoryObj = { render: () => <PixBlock scenario="blocked" /> };
export const ChaveMudouDeDono: StoryObj = { render: () => <PixBlock scenario="ownerChanged" /> };
export const EmAnalise: StoryObj = { render: () => <PixBlock scenario="review" /> };
export const CopiaECola: StoryObj = { render: () => <PixBlock variant="charge" /> };
export const ComprovanteAgendado: StoryObj = { render: () => <PixReceiptBlock state="scheduled" /> };
export const ComprovanteEmAnalise: StoryObj = { render: () => <PixReceiptBlock state="review" /> };
