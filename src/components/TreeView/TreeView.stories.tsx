import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { TreeView, type TreeNode } from "./TreeView";

const files: TreeNode[] = [
  {
    id: "src",
    label: "src",
    children: [
      {
        id: "src/components",
        label: "components",
        children: [
          { id: "src/components/Button.tsx", label: "Button.tsx", meta: "4 KB" },
          { id: "src/components/Card.tsx", label: "Card.tsx", meta: "3 KB" },
          { id: "src/components/TreeView.tsx", label: "TreeView.tsx", meta: "9 KB" },
        ],
      },
      { id: "src/hooks", label: "hooks", children: [{ id: "src/hooks/useTheme.ts", label: "useTheme.ts", meta: "1 KB" }] },
      { id: "src/index.ts", label: "index.ts", meta: "2 KB" },
    ],
  },
  { id: "docs", label: "docs", children: [{ id: "docs/README.md", label: "README.md", meta: "6 KB" }] },
  { id: "package.json", label: "package.json", meta: "2 KB" },
  { id: "LICENSE", label: "LICENSE", meta: "11 KB" },
];

const meta = {
  id: "components-organisms-treeview",
  title: "Components/Organisms/TreeView",
  component: TreeView,
  tags: ["autodocs"],
  args: { label: "Project files", items: files, defaultExpanded: ["src", "src/components"], defaultSelected: "src/components/TreeView.tsx" },
  decorators: [(Story) => <div style={{ maxWidth: 320 }}><Story /></div>],
} satisfies Meta<typeof TreeView>;
export default meta;
type Story = StoryObj<typeof TreeView>;

export const Padrao: Story = { name: "Default" };

export const SobDemanda: Story = {
  name: "Load on demand",
  render: () => {
    const [picked, setPicked] = useState<string | null>(null);
    const lazy: TreeNode[] = [
      { id: "photos", label: "Photos", hasChildren: true },
      { id: "contracts", label: "Contracts", hasChildren: true },
      { id: "broken", label: "Shared with me", hasChildren: true },
    ];
    return (
      <div style={{ display: "grid", gap: "var(--space-2)" }}>
        <TreeView
          label="Drive"
          items={lazy}
          onSelect={setPicked}
          loadChildren={(node) =>
            new Promise((resolve, reject) =>
              setTimeout(() => {
                if (node.id === "broken") reject(new Error("offline"));
                else resolve([1, 2, 3].map((n) => ({ id: `${node.id}/${n}`, label: `${node.label} ${n}.pdf`, meta: `${n * 120} KB` })));
              }, 700),
            )
          }
        />
        <p>Selected: {picked ?? "nothing"}</p>
      </div>
    );
  },
};

export const SemIcones: Story = { name: "Without icons", args: { showIcons: false } };
