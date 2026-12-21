import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { examples } from "@/lib/blocks/examples";
import { PageHeader } from "./PageHeader";

const meta = {
  title: "Blocks/PageHeader",
  component: PageHeader,
  parameters: { docs: { description: { component: "Opener for every inner page: title and breadcrumb, optionally over a photo banner." } } },
} satisfies Meta<typeof PageHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Plain: Story = { args: examples.PageHeader.Plain };
export const WithImage: Story = { args: examples.PageHeader.WithImage };
