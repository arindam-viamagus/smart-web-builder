import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { examples } from "@/lib/blocks/examples";
import { LinkTabs } from "./LinkTabs";

const meta = {
  title: "Blocks/LinkTabs",
  component: LinkTabs,
  parameters: { docs: { description: { component: "Links between versions of one document, such as languages." } } },
} satisfies Meta<typeof LinkTabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Languages: Story = { args: examples.LinkTabs.Languages };
