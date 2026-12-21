import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { examples } from "@/lib/blocks/examples";
import { HeroCarousel } from "./HeroCarousel";

const meta = {
  title: "Blocks/HeroCarousel",
  component: HeroCarousel,
  parameters: { docs: { description: { component: "Home page opener. Slides change only when the visitor asks." } } },
} satisfies Meta<typeof HeroCarousel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TwoSlides: Story = { args: examples.HeroCarousel.TwoSlides };
