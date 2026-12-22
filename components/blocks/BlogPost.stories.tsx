import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { examples } from "@/lib/blocks/examples";
import { BlogPost } from "./BlogPost";

const meta = {
  title: "Blocks/BlogPost",
  component: BlogPost,
  parameters: { docs: { description: { component: "The layout of every blog post. Only used on pages in content/pages/blog/. The dates come from the page." } } },
  args: { published: "2026-01-15" },
} satisfies Meta<typeof BlogPost>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithCover: Story = { args: examples.BlogPost.WithCover };
export const TextOnly: Story = { args: examples.BlogPost.TextOnly };
