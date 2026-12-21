import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { examples } from "@/lib/blocks/examples";
import { LogoGrid } from "./LogoGrid";

const meta = {
  title: "Blocks/LogoGrid",
  component: LogoGrid,
  parameters: { docs: { description: { component: "Partner or investor logos." } } },
} satisfies Meta<typeof LogoGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: examples.LogoGrid.Default };
