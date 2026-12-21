import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { examples } from "@/lib/blocks/examples";
import { RateTable } from "./RateTable";

const meta = {
  title: "Blocks/RateTable",
  component: RateTable,
  parameters: { docs: { description: { component: 'Rates and fees. Every figure must come from the approved rate sheet; the note is required.' } } },
} satisfies Meta<typeof RateTable>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: examples.RateTable.Default };
