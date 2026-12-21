import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { examples } from "@/lib/blocks/examples";
import { Checklists } from "./Checklists";

const meta = {
  title: "Blocks/Checklists",
  component: Checklists,
  parameters: { docs: { description: { component: "Side-by-side checklists such as eligibility and required documents." } } },
} satisfies Meta<typeof Checklists>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TwoLists: Story = { args: examples.Checklists.TwoLists };
