import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { examples } from "@/lib/blocks/examples";
import { AprCalculator } from "./AprCalculator";

const meta = {
  title: "Blocks/AprCalculator",
  component: AprCalculator,
  parameters: { docs: { description: { component: "Annual Percentage Rate including upfront charges. Figures are indicative." } } },
} satisfies Meta<typeof AprCalculator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: examples.AprCalculator.Default };
