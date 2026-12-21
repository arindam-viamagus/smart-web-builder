import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { examples } from "@/lib/blocks/examples";
import { Prose } from "./Prose";

const meta = {
  title: "Blocks/Prose",
  component: Prose,
  parameters: { docs: { description: { component: "Long documents in Markdown: policies, MITC, Fair Practice Code. Set lang for Indian-language pages." } } },
} satisfies Meta<typeof Prose>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Document: Story = { args: examples.Prose.Document };
