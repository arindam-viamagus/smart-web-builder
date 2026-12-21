import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { examples } from "@/lib/blocks/examples";
import { ContactDetails } from "./ContactDetails";

const meta = {
  title: "Blocks/ContactDetails",
  component: ContactDetails,
  parameters: { docs: { description: { component: 'Phone, email, branches and grievance contacts.' } } },
} satisfies Meta<typeof ContactDetails>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: examples.ContactDetails.Default };
