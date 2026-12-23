import { Reactions } from '../Reactions';
import type { Meta } from '@storybook/react';
import { Message } from './Message';
import { MessageExample } from '../../_demo/FoundationExamples';
export default {
  id: 'components-molecules-message',
  title: 'Components/Molecules/Message',
  component: Message,
  tags: ['autodocs'],
} satisfies Meta<typeof Message>;
export const Interativo = { name: "Interactive", render: () => <MessageExample /> };

export const ComReacoes = {
  name: "With reactions",
  render: () => (
    <div style={{ display: "grid", gap: 12, maxWidth: 520 }}>
      <Message author="Ana Souza" time="10:42" footer={<Reactions reactions={[{ emoji: "👍", count: 3, reacted: true }, { emoji: "🎉", count: 1 }]} onToggle={() => {}} />}>The new plan is live.</Message>
      <Message author="You" side="end" time="10:43" footer={<Reactions reactions={[{ emoji: "❤️", count: 2 }]} onToggle={() => {}} />}>Great, thanks!</Message>
    </div>
  ),
};
