import type { Preview } from "@storybook/nextjs-vite";
import "../components/blocks/tokens.css";

const preview: Preview = {
  parameters: {
    layout: "fullscreen",
    backgrounds: { options: { canvas: { name: "Canvas", value: "#f6f8fa" } }, initialGlobals: { backgrounds: { value: "canvas" } } },
    nextjs: { appDirectory: true },
  },
};

export default preview;
