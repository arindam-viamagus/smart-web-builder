import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { examples } from "@/lib/blocks/examples";
import { EmiCalculator } from "./EmiCalculator";

const meta = {
  title: "Blocks/EmiCalculator",
  component: EmiCalculator,
  parameters: { docs: { description: { component: 'Interactive EMI estimate. The disclaimer is always shown.' } } },
} satisfies Meta<typeof EmiCalculator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: examples.EmiCalculator.Default };
