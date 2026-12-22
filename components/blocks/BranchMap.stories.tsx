import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { examples } from "@/lib/blocks/examples";
import { BranchMap } from "./BranchMap";

const meta = {
  title: "Blocks/BranchMap",
  component: BranchMap,
  parameters: { docs: { description: { component: "The branch network: a map with a ring on each branch, and the same places written out by state." } } },
} satisfies Meta<typeof BranchMap>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: examples.BranchMap.Default };
