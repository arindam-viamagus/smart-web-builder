import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { examples } from "@/lib/blocks/examples";
import { Faq } from "./Faq";

const meta = {
  title: "Blocks/Faq",
  component: Faq,
  parameters: { docs: { description: { component: 'Questions and answers. Answers stay factual and make no promises.' } } },
} satisfies Meta<typeof Faq>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: examples.Faq.Default };
