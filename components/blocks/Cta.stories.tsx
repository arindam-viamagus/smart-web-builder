import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { examples } from "@/lib/blocks/examples";
import { Cta } from "./Cta";

const meta = {
  title: "Blocks/Cta",
  component: Cta,
  parameters: { docs: { description: { component: 'A single call to action. Use primary button style only.' } } },
} satisfies Meta<typeof Cta>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: examples.Cta.Default };
