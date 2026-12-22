import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { examples } from "@/lib/blocks/examples";
import { BranchMap } from "./BranchMap";

const meta = {
  title: "Blocks/BranchMap",
  component: BranchMap,
  parameters: { docs: { description: { component: "The branch network: an interactive map of India with a pin on each branch, and the same places written out by state. Point at a pin or a place for its address. The addresses come from the Contact page." } } },
} satisfies Meta<typeof BranchMap>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { ...examples.BranchMap.Default, branches: examples.BranchLocator.Default.branches } };
