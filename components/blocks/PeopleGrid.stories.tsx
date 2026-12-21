import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { examples } from "@/lib/blocks/examples";
import { PeopleGrid } from "./PeopleGrid";

const meta = {
  title: "Blocks/PeopleGrid",
  component: PeopleGrid,
  parameters: { docs: { description: { component: "Team or board cards; a card with a biography opens it in a dialog." } } },
} satisfies Meta<typeof PeopleGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: examples.PeopleGrid.Default };
