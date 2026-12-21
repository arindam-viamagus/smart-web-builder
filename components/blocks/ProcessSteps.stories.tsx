import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { examples } from "@/lib/blocks/examples";
import { ProcessSteps } from "./ProcessSteps";

const meta = {
  title: "Blocks/ProcessSteps",
  component: ProcessSteps,
  parameters: { docs: { description: { component: "A numbered or lettered process with optional escalation notes." } } },
} satisfies Meta<typeof ProcessSteps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: examples.ProcessSteps.Default };
