import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { examples } from "@/lib/blocks/examples";
import { RichText } from "./RichText";

const meta = {
  title: "Blocks/RichText",
  component: RichText,
  parameters: { docs: { description: { component: 'Plain paragraphs. A line starting with `- ` becomes a bullet.' } } },
} satisfies Meta<typeof RichText>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Paragraphs: Story = { args: examples.RichText.Paragraphs };
