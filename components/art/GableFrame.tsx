import { useId } from "react";
import type { ImageRef } from "@/lib/blocks/schemas";
import { Picture } from "@/components/ui/Picture";

// The site's signature: a photo seen through a house-shaped window. The roof
// echoes the peak in the Sahayya logo. A line drawing of the same shape sits
// just behind it and draws itself.
const shape =
  "M.46,.018 Q.5,-.004 .54,.018 L.965,.235 Q1,.253 1,.29 L1,.94 Q1,1 .94,1 L.06,1 Q0,1 0,.94 L0,.29 Q0,.253 .035,.235 Z";

const outlines = {
  portrait: { box: "0 0 400 500", d: "M184,9 Q200,-2 216,9 L386,117 Q400,126 400,145 L400,476 Q400,500 376,500 L24,500 Q0,500 0,476 L0,145 Q0,126 14,117 Z" },
  landscape: { box: "0 0 500 400", d: "M230,7 Q250,-2 270,7 L482,94 Q500,101 500,116 L500,376 Q500,400 470,400 L30,400 Q0,400 0,376 L0,116 Q0,101 18,94 Z" },
} as const;

export function GableFrame({
  image,
  sizes,
  shape: kind = "portrait",
  preload = false,
  now = false,
}: {
  image: ImageRef;
  sizes: string;
  shape?: keyof typeof outlines;
  preload?: boolean;
  /** Draw the outline as soon as the page opens (top of the page). */
  now?: boolean;
}) {
  const id = useId();
  const { box, d } = outlines[kind];
  return (
    <div className={`relative ${kind === "portrait" ? "aspect-[4/5]" : "aspect-[5/4]"}`}>
      <svg aria-hidden width="0" height="0" className="absolute">
        <clipPath id={id} clipPathUnits="objectBoundingBox">
          <path d={shape} />
        </clipPath>
      </svg>
      <svg aria-hidden viewBox={box} className={`absolute inset-0 h-full w-full translate-x-[5%] -translate-y-[3.5%] overflow-visible text-highlight draw ${now ? "draw-now" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.5">
        <path className="ln" pathLength={1} d={d} />
      </svg>
      <div className="absolute inset-0 bg-surface-inverse" style={{ clipPath: `url(#${id})` }}>
        <Picture image={image} sizes={sizes} preload={preload} />
      </div>
    </div>
  );
}
