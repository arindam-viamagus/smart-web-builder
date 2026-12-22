import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { examples } from "@/lib/blocks/examples";
import { BuildJourney } from "./BuildJourney";

const meta = {
  title: "Blocks/BuildJourney",
  component: BuildJourney,
  parameters: { docs: { description: { component: "Three or four steps beside a home that is built as the visitor scrolls. With reduced motion the stages change without movement." } } },
} satisfies Meta<typeof BuildJourney>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FourSteps: Story = { args: examples.BuildJourney.FourSteps };
