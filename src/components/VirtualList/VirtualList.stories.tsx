import type { Meta, StoryObj } from "@storybook/react";
import { useCallback, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { Button } from "../Button";
import { VirtualList } from "./VirtualList";
import type { VirtualListHandle } from "./VirtualList";

interface Row {
  id: number;
  title: string;
  detail: string;
}

const subjects = ["Invoice sent", "Build finished", "New comment", "Order shipped", "Password changed", "Report ready"];
const makeRows = (count: number, from = 0): Row[] =>
  Array.from({ length: count }, (_, i) => {
    const n = from + i + 1;
    return { id: n, title: `${subjects[n % subjects.length]} #${n}`, detail: `Event ${n} of the activity log` };
  });
const tenThousand = makeRows(10000);

const row: CSSProperties = {
  display: "grid",
  alignContent: "center",
  gap: 2,
  height: "100%",
  padding: "0 var(--space-4)",
  borderBottom: "1px solid var(--line)",
  boxSizing: "border-box",
};
const muted: CSSProperties = { color: "var(--ink-3)", fontSize: "var(--text-xs)" };
const renderRow = (item: Row) => (
  <div style={row}>
    <span style={{ color: "var(--ink-1)" }}>{item.title}</span>
    <span style={muted}>{item.detail}</span>
  </div>
);

const meta = {
  id: "components-organisms-virtuallist",
  title: "Components/Organisms/VirtualList",
  component: VirtualList,
  tags: ["autodocs"],
  args: {
    items: tenThousand,
    renderItem: renderRow as (item: unknown, index: number) => React.ReactNode,
    getKey: (item: unknown) => (item as Row).id,
    label: "Activity log",
    itemHeight: 56,
    height: 420,
  },
  decorators: [(Story) => <div style={{ maxWidth: 560 }}><Story /></div>],
} satisfies Meta<typeof VirtualList>;
export default meta;
type Story = StoryObj<typeof VirtualList>;

export const Padrao: Story = { name: "Default" };

const lengths = [
  "Can we move the review to Thursday?",
  "The new build is on staging. I checked the sign-in flow, the settings page and the export, and all three work. The only thing left is the empty state of the reports page, which still shows the old illustration.",
  "Done.",
  "I left two comments on the draft: one about the order of the sections and one about the chart colors in dark mode.",
];
const messages = Array.from({ length: 2000 }, (_, i) => ({
  id: i + 1,
  author: ["Ana", "Bruno", "Carla", "Diego"][i % 4],
  text: lengths[(i * 7) % lengths.length],
}));

export const AlturaVariavel: Story = {
  name: "Variable height",
  render: () => (
    <VirtualList
      items={messages}
      getKey={(m) => m.id}
      label="Messages"
      estimateHeight={72}
      height={420}
      renderItem={(m) => (
        <div style={{ padding: "var(--space-3) var(--space-4)", borderBottom: "1px solid var(--line)" }}>
          <div style={{ color: "var(--ink-1)", fontWeight: "var(--weight-medium, 500)" as CSSProperties["fontWeight"] }}>{m.author}</div>
          <p style={{ margin: "var(--space-1) 0 0" }}>{m.text}</p>
        </div>
      )}
    />
  ),
};

const countries = ["Argentina", "Brazil", "Canada", "Chile", "Colombia", "France", "Germany", "Japan", "Mexico", "Portugal", "Spain", "Uruguay"];
const cities = Array.from({ length: 5000 }, (_, i) => ({ id: `c${i + 1}`, name: `City ${i + 1}`, country: countries[i % countries.length] }));

function SelectableDemo() {
  const [picked, setPicked] = useState<string | null>("c3");
  return (
    <div style={{ display: "grid", gap: "var(--space-3)" }}>
      <VirtualList
        items={cities}
        getKey={(c) => c.id}
        label="Cities"
        selectable
        selectedKey={picked}
        onSelect={(_, key) => setPicked(String(key))}
        itemHeight={44}
        height={360}
        renderItem={(c) => (
          <div style={{ ...row, display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--space-3)" }}>
            <span>{c.name}</span>
            <span style={muted}>{c.country}</span>
          </div>
        )}
      />
      <p style={{ margin: 0, color: "var(--ink-2)" }}>Picked: {cities.find((c) => c.id === picked)?.name ?? "none"}</p>
    </div>
  );
}

export const Selecionavel: Story = { name: "Selectable", render: () => <SelectableDemo /> };

function LoadMoreDemo() {
  const [items, setItems] = useState(() => makeRows(40));
  const [loading, setLoading] = useState(false);
  const total = 200;
  const loadMore = useCallback(() => {
    setLoading(true);
    window.setTimeout(() => {
      setItems((prev) => [...prev, ...makeRows(40, prev.length)]);
      setLoading(false);
    }, 600);
  }, []);
  return (
    <VirtualList
      items={items}
      getKey={(r) => r.id}
      label="Activity log"
      itemHeight={56}
      height={420}
      renderItem={renderRow}
      onEndReached={loadMore}
      loading={loading}
      hasMore={items.length < total}
    />
  );
}

export const CarregarMais: Story = { name: "Load more", render: () => <LoadMoreDemo /> };

function JumpDemo() {
  const list = useRef<VirtualListHandle>(null);
  return (
    <div style={{ display: "grid", gap: "var(--space-3)" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
        <Button variant="secondary" onClick={() => list.current?.scrollToIndex(0, { align: "start" })}>First row</Button>
        <Button variant="secondary" onClick={() => list.current?.scrollToIndex(4999, { align: "center" })}>Go to row 5,000</Button>
        <Button variant="secondary" onClick={() => list.current?.scrollToIndex(9999, { align: "end" })}>Last row</Button>
      </div>
      <VirtualList ref={list} items={tenThousand} getKey={(r) => r.id} label="Activity log" itemHeight={56} height={420} renderItem={renderRow} />
    </div>
  );
}

export const IrParaLinha: Story = { name: "Scroll to a row", render: () => <JumpDemo /> };

export const Vazio: Story = {
  name: "Empty",
  args: { items: [], emptyState: "No events in the last 30 days." },
};
