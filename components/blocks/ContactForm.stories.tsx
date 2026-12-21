import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { examples } from "@/lib/blocks/examples";
import { ContactForm } from "./ContactForm";

const meta = {
  title: "Blocks/ContactForm",
  component: ContactForm,
  parameters: { docs: { description: { component: "Opens the visitor's email app with the message filled in. Nothing is stored." } } },
} satisfies Meta<typeof ContactForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: examples.ContactForm.Default };
