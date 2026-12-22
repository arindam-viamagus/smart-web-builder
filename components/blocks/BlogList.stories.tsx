import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { examples } from "@/lib/blocks/examples";
import { BlogList } from "./BlogList";

const meta = {
  title: "Blocks/BlogList",
  component: BlogList,
  parameters: { docs: { description: { component: "Every blog post, newest first. Used on /blog; the posts are found automatically." } } },
  args: {
    posts: [
      { href: "/blog/sample-one", heading: "Sample post with a cover photo", description: "Sample description of the post.", published: "2026-01-15", cover: { src: "/images/modern-home.webp", alt: "" } },
      { href: "/blog/sample-two", heading: "Sample post without a photo", description: "Sample description of the post.", published: "2026-01-02" },
    ],
  },
} satisfies Meta<typeof BlogList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: examples.BlogList.Default };
