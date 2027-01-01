import { useEffect, useRef, useState } from 'react';
import { Badge, Button, Drawer, Item, PageHeader } from '../index';
import styles from './ConversationExample.module.css';
import { ConversationBlock } from '../blocks/ConversationBlock';
import type { ConversationMessage } from '../blocks/ConversationBlock';

type Outcome = 'success' | 'error' | 'late';
const history: ConversationMessage[] = [
  { id: 'seed-1', author: 'You', side: 'end', time: '09:12', content: 'Which materials still need review for the Aurora project delivery?' },
  { id: 'seed-2', author: 'Assistant', time: '09:12', content: 'Two are left: the Content guide and the Review checklist. The Visual references are already approved.' },
  { id: 'seed-3', author: 'You', side: 'end', time: '09:14', content: 'Who has the checklist?' },
  { id: 'seed-4', author: 'Assistant', time: '09:14', content: 'Clara Dias. She reviews it on January 19.' },
];
type Attempt = { id: number; text: string; controller: AbortController };
// The answer follows the question: before, three fixed replies took turns whatever was asked, and one
// said it had told Clara without anyone asking.
// Each new message a minute after the last one, from 09:15.
const clock = (n: number) => `09:${String(14 + n).padStart(2, '0')}`;
function replyTo(text: string) {
  const q = text.toLowerCase();
  if (/checklist|lista de revis/.test(q)) return 'The Review checklist has 12 items; 4 are left, all about accessibility. Clara reviews it on January 19.';
  // A name answers for that person's own deadline, before the generic "when" rule gives the delivery date.
  if (/clara/.test(q)) return 'The Review checklist has 12 items; 4 are left, all about accessibility. Clara reviews it on January 19.';
  if (/bruno/.test(q)) return 'The Content guide is with Bruno, in review. His review is due January 12.';
  // The page itself shows two "Missing" badges: asking what is missing gets the answer it already has.
  if (/missing|left|pending|falta|pendente|pendiente|queda/.test(q)) return 'Two are left: the Content guide and the Review checklist. The Visual references are already approved.';
  if (/guide|guia|guía/.test(q)) return 'The Content guide is with Bruno, in review. His review is due January 12.';
  if (/when|deadline|delivery|date|prazo|entrega|quando|fecha|plazo|cuándo|cuando/.test(q)) return 'Delivery is still on January 22. The deadline has not changed.';
  if (/who|quem|quién|quien/.test(q)) return 'Bruno has the Content guide, Clara the Review checklist and Ana the client delivery.';
  return 'I did not find that in the project. Ask about a material, a deadline or who owns it.';
}
const materials = [
  { title: 'Content guide', description: 'In review · Bruno', tone: 'warn' as const, status: 'Missing' },
  { title: 'Review checklist', description: 'In review · Clara', tone: 'warn' as const, status: 'Missing' },
  { title: 'Visual references', description: 'Approved yesterday · Ana', tone: 'success' as const, status: 'Done' },
];
const deadlines = [
  { title: 'Content guide review', owner: 'Bruno', date: 'Jan 12' },
  { title: 'Accessibility checklist', owner: 'Clara', date: 'Jan 19' },
  { title: 'Client delivery', owner: 'Ana', date: 'Jan 22' },
];
const activity = [
  { title: 'Visual references approved', who: 'Ana', when: 'Yesterday' },
  { title: 'Content guide sent for review', who: 'Bruno', when: 'Dec 28' },
  { title: '12 items added to the Review checklist', who: 'Clara', when: 'Dec 27' },
];
/** Synthetic adapter: no API, microphone, credentials or external persistence. `outcome` simula o próximo envio. */
export function ConversationExample({ presentation = 'inline', outcome = 'success' }: { presentation?: 'inline' | 'drawer'; outcome?: Outcome }) {
  const [open, setOpen] = useState(false);
  // From 1024 px the conversation sits beside the page without covering it, and its history takes the
  // height of the window; on a phone it stays a modal sheet with a 360 px history.
  const [wide, setWide] = useState(false);
  const [room, setRoom] = useState(360);
  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)');
    const measure = () => { setWide(query.matches); setRoom(query.matches ? Math.max(320, window.innerHeight - 400) : 360); };
    measure();
    query.addEventListener('change', measure);
    window.addEventListener('resize', measure);
    return () => { query.removeEventListener('change', measure); window.removeEventListener('resize', measure); };
  }, []);
  const [messages, setMessages] = useState<ConversationMessage[]>(history);
  const [draft, setDraft] = useState('');
  const draftRef = useRef(draft);
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle');
  const [notice, setNotice] = useState('');
  const sequence = useRef(0);
  const current = useRef<Attempt | null>(null);
  const failed = useRef<string | null>(null);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  useEffect(() => () => { current.current?.controller.abort(); current.current = null; timers.current.forEach(clearTimeout); }, []);
  function changeDraft(text: string) { draftRef.current = text; setDraft(text); }
  function cancel() {
    current.current?.controller.abort(); current.current = null;
    setStatus('idle'); setNotice('Sending cancelled. Draft kept.');
  }
  function send(text: string, retry = false) {
    if (current.current || !text.trim()) return;
    const attempt: Attempt = { id: ++sequence.current, text, controller: new AbortController() };
    current.current = attempt; setStatus('sending'); setNotice('');
    // Simulates even a provider that delivers a response after abort; identity + signal guard both paths.
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      if (current.current?.id !== attempt.id || attempt.controller.signal.aborted) return;
      current.current = null;
      if (outcome === 'error' && !retry) { failed.current = attempt.text; setStatus('error'); return; }
      failed.current = null;
      setMessages(items => [...items, { id: `sent-${attempt.id}`, author: 'You', side: 'end', time: clock(attempt.id), content: attempt.text }, { id: `reply-${attempt.id}`, author: 'Assistant', time: clock(attempt.id), content: replyTo(attempt.text) }]);
      if (draftRef.current === attempt.text) changeDraft('');
      setStatus('idle'); setNotice('Message sent.');
    }, outcome === 'late' ? 1400 : 450);
    timers.current.add(timer);
  }
  const block = <ConversationBlock messages={messages} draft={draft} onDraftChange={changeDraft} status={status} onSend={text => send(text)} onRetry={() => { if (failed.current !== null) send(failed.current, true); }} onCancel={cancel} historyHeight={presentation === 'drawer' ? room : 600} />;
  const project = <section className={styles.project} aria-label="Aurora project">
    <h2>Delivery materials</h2>
    <ul>{materials.map(item => <li key={item.title}><Item variant="plain" title={item.title} description={item.description} actions={<Badge tone={item.tone}>{item.status}</Badge>} /></li>)}</ul>
  </section>;
  // Beside the page, the open panel takes its own column: the page moves over instead of hiding under it.
  const beside = wide && open;
  if (presentation === 'drawer') return <div className={beside ? `${styles.page} ${styles.shifted}` : styles.page}>
    <PageHeader title="Aurora project" lead="Delivery on January 22. Two materials still in review." actions={<Button variant="primary" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Close conversation' : 'Open conversation'}</Button>} />
    <div className={styles.columns}>
      {project}
      <section className={styles.project} aria-label="Deadlines">
        <h2>Upcoming deadlines</h2>
        <ul>{deadlines.map(item => <li key={item.title}><Item variant="plain" title={item.title} description={item.owner} actions={<span className={styles.date}>{item.date}</span>} /></li>)}</ul>
      </section>
    </div>
    <section className={styles.project} aria-label="Recent activity">
      <h2>Recent activity</h2>
      <ul>{activity.map(item => <li key={item.title}><Item variant="plain" title={item.title} description={item.who} actions={<span className={styles.date}>{item.when}</span>} /></li>)}</ul>
    </section>
    <Drawer modal={!wide} width={wide ? 360 : undefined} open={open} onOpenChange={next => { if (!next && current.current) cancel(); setOpen(next); }} title="Ask about the project">{block}<p role="status" className={styles.notice}>{notice}</p></Drawer>
  </div>;
  return <div className={styles.page}>
    <PageHeader title="Ask about the Aurora project" lead="The assistant reads the project's materials, deadlines and owners." />
    <div className={styles.layout}>
      <div className={styles.chat}>{block}<p role="status" className={styles.notice}>{notice}</p></div>
      <aside>{project}</aside>
    </div>
  </div>;
}
