import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { examples } from "@/lib/blocks/examples";
import { ProductCards } from "./ProductCards";

const meta = {
  title: "Blocks/ProductCards",
  component: ProductCards,
  parameters: { docs: { description: { component: 'Up to six loan products side by side.' } } },
} satisfies Meta<typeof ProductCards>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Three: Story = { args: examples.ProductCards.Three };
export const Mosaic: Story = { args: examples.ProductCards.Mosaic };
