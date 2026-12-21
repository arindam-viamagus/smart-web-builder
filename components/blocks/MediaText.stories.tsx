import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { examples } from "@/lib/blocks/examples";
import { MediaText } from "./MediaText";

const meta = {
  title: "Blocks/MediaText",
  component: MediaText,
  parameters: { docs: { description: { component: "Text beside an image. Tone brand puts it on the navy band." } } },
} satisfies Meta<typeof MediaText>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: examples.MediaText.Default };
export const Brand: Story = { args: examples.MediaText.Brand };
