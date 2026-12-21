import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { examples } from "@/lib/blocks/examples";
import { DocumentList } from "./DocumentList";

const meta = {
  title: "Blocks/DocumentList",
  component: DocumentList,
  parameters: { docs: { description: { component: "Downloads and links, grouped, in one to three columns." } } },
} satisfies Meta<typeof DocumentList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TwoColumns: Story = { args: examples.DocumentList.TwoColumns };
