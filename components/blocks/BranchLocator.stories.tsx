import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { examples } from "@/lib/blocks/examples";
import { BranchLocator } from "./BranchLocator";

const meta = {
  title: "Blocks/BranchLocator",
  component: BranchLocator,
  parameters: { docs: { description: { component: "Branches filtered by state, each with a Google Maps link." } } },
} satisfies Meta<typeof BranchLocator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: examples.BranchLocator.Default };
