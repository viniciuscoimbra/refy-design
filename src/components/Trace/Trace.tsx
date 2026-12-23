import type { ReactNode } from 'react';
import { Accordion } from '../Accordion';
import { Badge } from '../Badge';
import { CodeBlock } from '../CodeBlock';
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
export interface TraceStep {
  id: string;
  title: string;
  status: 'pending' | 'running' | 'complete' | 'error';
  duration?: string;
  /** Raw detail of the step, shown in a CodeBlock. */
  detail?: string;
  /** Language of `detail` in the CodeBlock. Default `"json"`; `"text"` for plain lines. */
  detailLanguage?: string;
  /** Free content of the step, such as a list of files or links, shown in place of the CodeBlock. */
  content?: ReactNode;
}
export interface TraceProps {
  steps: TraceStep[];
  label?: string;
}
export function Trace({ steps, label: labelProp }: TraceProps) {
  const m = useComponentMessages("trace", enMessages.trace);
  const label = labelProp ?? m.label;
  const labels = { pending: m.pending, running: m.running, complete: m.complete, error: m.error };
  return (
    <section aria-label={label}>
      <Accordion
        type="multiple"
        items={steps.map((step) => ({
          id: step.id,
          title: (
            <span>
              {step.title}{' '}
              <Badge
                tone={
                  step.status === 'error'
                    ? 'danger'
                    : step.status === 'complete'
                      ? 'success'
                      : 'neutral'
                }
              >
                {labels[step.status]}
              </Badge>{' '}
              {step.duration}
            </span>
          ),
          content: step.content ?? (step.detail != null ? (
            <CodeBlock label={step.title} code={step.detail} language={step.detailLanguage ?? "json"} />
          ) : null),
        }))}
      />
    </section>
  );
}
