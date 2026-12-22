import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { examples } from "@/lib/blocks/examples";
import { Hero } from "./Hero";

const meta = {
  title: "Blocks/Hero",
  component: Hero,
  parameters: { docs: { description: { component: 'Page opener. One per page, always first. Tone `brand` at most once per page.' } } },
} satisfies Meta<typeof Hero>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = { args: examples.Hero.Light };
export const Brand: Story = { args: examples.Hero.Brand };
export const WithPhoto: Story = { args: examples.Hero.WithPhoto };
