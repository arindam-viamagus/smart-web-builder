import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { examples } from "@/lib/blocks/examples";
import { FeatureList } from "./FeatureList";

const meta = {
  title: "Blocks/FeatureList",
  component: FeatureList,
  parameters: { docs: { description: { component: "Features and benefits: a title and one sentence each." } } },
} satisfies Meta<typeof FeatureList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: examples.FeatureList.Default };
