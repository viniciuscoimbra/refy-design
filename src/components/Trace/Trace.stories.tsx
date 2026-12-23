import type { Meta } from '@storybook/react';
import { Trace } from './Trace';
import { TraceExample } from '../../_demo/FoundationExamples';
export default {
  id: 'components-organisms-trace',
  title: 'Components/Organisms/Trace',
  component: Trace,
  tags: ['autodocs'],
} satisfies Meta<typeof Trace>;
export const Interativo = { name: "Interactive", render: () => <TraceExample /> };

/** Explicit public state; it does not call external services. */
export const ComErro = { name: "With error", render: () => <Trace steps={[{ id: "read", title: "Read references", status: "complete", detail: '{"references": 3}' }, { id: "process", title: "Process content", status: "error", detail: '{"error": "Could not process. Try again."}' }]} /> };

export const ConteudoLivre = { name: "Free content", render: () => <Trace steps={[{ id: "search", title: "Searched the web", status: "complete", duration: "1.2s", content: <ul style={{ margin: 0 }}><li><a href="#a">Pricing page</a></li><li><a href="#b">Changelog</a></li></ul> }, { id: "read", title: "Read 3 files", status: "complete", detail: "src/app.ts\nsrc/routes.ts\nREADME.md", detailLanguage: "text" }]} /> };
