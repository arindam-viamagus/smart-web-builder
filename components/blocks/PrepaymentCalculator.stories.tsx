import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { examples } from "@/lib/blocks/examples";
import { PrepaymentCalculator } from "./PrepaymentCalculator";

const meta = {
  title: "Blocks/PrepaymentCalculator",
  component: PrepaymentCalculator,
  parameters: { docs: { description: { component: "Shows how a prepayment changes the EMI or the tenure. Figures are indicative." } } },
} satisfies Meta<typeof PrepaymentCalculator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: examples.PrepaymentCalculator.Default };
