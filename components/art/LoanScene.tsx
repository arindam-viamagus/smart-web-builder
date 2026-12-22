import type { ReactNode } from "react";

// One illustration per loan product, drawn with the site's own colours.
// Decorative: the card's title says what the loan is.
export type SceneName = "property" | "plot" | "construction" | "home";

const Palm = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0C4-30 3-58-5-88" className="fill-none stroke-art-brick-dark" strokeWidth="6" strokeLinecap="round" />
    <g className="fill-art-leaf">
      <path d="M-5-88C-22-104-40-100-50-84-34-92-18-90-5-88Z" />
      <path d="M-5-88C-14-110-32-118-46-110-28-108-14-98-5-88Z" />
      <path d="M-5-88C2-112 20-120 36-112 18-108 6-98-5-88Z" />
      <path d="M-5-88C12-102 32-98 42-80 26-90 10-90-5-88Z" />
    </g>
  </g>
);

const Tree = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0V-34" className="stroke-art-brick-dark" strokeWidth="5" strokeLinecap="round" />
    <circle cx="0" cy="-52" r="25" className="fill-art-leaf" />
    <circle cx="13" cy="-42" r="16" className="fill-art-leaf-light" />
  </g>
);

const Window = ({ x, y, w = 30, h = 30 }: { x: number; y: number; w?: number; h?: number }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="2" className="fill-art-glass stroke-art-line" strokeWidth="2.5" />
    <path d={`M${x + w / 2} ${y}V${y + h}`} className="stroke-art-line" strokeWidth="2" />
  </g>
);

const scenes: Record<SceneName, ReactNode> = {
  // A shop on the ground floor, the family home above it.
  property: (
    <>
      <circle cx="318" cy="66" r="26" className="fill-art-sun" />
      <Palm x={330} y={232} />
      <rect x="92" y="72" width="184" height="160" className="fill-art-wall stroke-art-line" strokeWidth="3" />
      <rect x="82" y="62" width="204" height="13" rx="3" className="fill-art-roof" />
      <rect x="108" y="36" width="38" height="26" rx="4" className="fill-art-leaf-light stroke-art-line" strokeWidth="2.5" />
      <Window x={114} y={92} />
      <Window x={169} y={92} />
      <Window x={224} y={92} />
      <g className="stroke-art-line" strokeWidth="2.5">
        <path d="M104 142H264M114 128V142M132 128V142M150 128V142M168 128V142M186 128V142M204 128V142M222 128V142M240 128V142M258 128V142M104 128H264" />
      </g>
      <path d="M84 150H284L296 176H72Z" className="fill-art-sun" />
      <path d="M118 150H152L148 176H108ZM184 150H218L224 176H184ZM252 150H284L296 176H262Z" className="fill-art-wall" />
      <path d="M84 150H284L296 176H72Z" className="fill-none stroke-art-line" strokeWidth="3" strokeLinejoin="round" />
      <rect x="108" y="186" width="82" height="46" className="fill-art-shade stroke-art-line" strokeWidth="2.5" />
      <g className="fill-art-brick"><rect x="116" y="206" width="14" height="24" /><rect x="152" y="212" width="14" height="18" /></g>
      <g className="fill-art-leaf"><rect x="134" y="198" width="14" height="32" /><rect x="170" y="204" width="12" height="26" /></g>
      <rect x="208" y="184" width="44" height="48" className="fill-art-roof" />
      <circle cx="243" cy="210" r="2.5" className="fill-art-sun" />
    </>
  ),
  // A pegged-out plot, with the future home as a dotted outline.
  plot: (
    <>
      <circle cx="78" cy="62" r="24" className="fill-art-sun" />
      <Tree x={58} y={226} s={1.15} />
      <Palm x={356} y={226} s={0.95} />
      <path d="M92 232 134 192H290L332 232Z" className="fill-art-leaf-light stroke-art-line" strokeWidth="3" strokeLinejoin="round" />
      <path d="M146 206V126L212 78L278 126V206Z M196 206V166H228V206M160 138H188V162H160ZM238 138H266V162H238Z" className="fill-none stroke-art-line" strokeWidth="2.5" strokeDasharray="7 6" strokeLinejoin="round" />
      <g className="stroke-art-brick-dark" strokeWidth="6" strokeLinecap="round"><path d="M92 234V206M134 192V170M290 192V170M332 234V206" /></g>
      <path d="M92 212 134 176H290L332 212Z" className="fill-none stroke-art-brick" strokeWidth="2.5" />
      <path d="M212 78V36" className="stroke-art-line" strokeWidth="3" strokeLinecap="round" />
      <path d="M213 36 250 47 213 59Z" className="fill-art-brick stroke-art-line" strokeWidth="2.5" strokeLinejoin="round" />
    </>
  ),
  // Walls going up behind bamboo scaffolding.
  construction: (
    <>
      <circle cx="332" cy="60" r="24" className="fill-art-sun" />
      <rect x="100" y="150" width="190" height="82" className="fill-art-brick stroke-art-line" strokeWidth="3" />
      <g className="stroke-art-wall" strokeWidth="2" opacity=".75">
        <path d="M102 166H288M102 182H288M102 198H288M102 214H288M124 152V166M156 152V166M188 152V166M220 152V166M252 152V166M140 166V182M172 166V182M204 166V182M236 166V182M268 166V182M124 182V198M156 182V198M252 182V198M140 198V214M268 198V214M124 214V230M156 214V230M252 214V230" />
      </g>
      <rect x="178" y="180" width="40" height="52" className="fill-art-shade stroke-art-line" strokeWidth="3" />
      <rect x="92" y="138" width="206" height="13" rx="2" className="fill-art-shade stroke-art-line" strokeWidth="3" />
      <g className="fill-art-shade stroke-art-line" strokeWidth="3"><rect x="104" y="72" width="16" height="66" /><rect x="186" y="72" width="16" height="66" /><rect x="270" y="72" width="16" height="66" /></g>
      <g className="stroke-art-line" strokeWidth="2.5" strokeLinecap="round"><path d="M108 72V54M116 72V50M190 72V52M198 72V56M274 72V50M282 72V54" /></g>
      <path d="M120 138V112H186V138Z" className="fill-art-brick stroke-art-line" strokeWidth="3" />
      <path d="M306 232V84M340 232V84M300 184H346M300 134H346M306 184L340 134M306 232L340 184" className="fill-none stroke-art-sun" strokeWidth="6" strokeLinecap="round" />
      <g className="fill-art-brick stroke-art-line" strokeWidth="2.5"><rect x="36" y="216" width="26" height="15" /><rect x="62" y="216" width="26" height="15" /><rect x="48" y="201" width="26" height="15" /></g>
    </>
  ),
  // A finished home with a lit doorway.
  home: (
    <>
      <circle cx="74" cy="64" r="24" className="fill-art-sun" />
      <Tree x={74} y={232} s={1.2} />
      <Palm x={348} y={232} s={0.95} />
      <path d="M116 232V118L206 52L296 118V232Z" className="fill-art-wall stroke-art-line" strokeWidth="3" strokeLinejoin="round" />
      <path d="M100 126 206 46 312 126" className="fill-none stroke-art-roof" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="206" cy="98" r="14" className="fill-art-glass stroke-art-line" strokeWidth="2.5" />
      <Window x={134} y={142} w={38} h={36} />
      <Window x={240} y={142} w={38} h={36} />
      <rect x="184" y="160" width="44" height="72" rx="3" className="fill-art-sun stroke-art-line" strokeWidth="3" />
      <circle cx="219" cy="198" r="3" className="fill-art-line" />
      <path d="M176 232H236" className="stroke-art-brick" strokeWidth="8" strokeLinecap="round" />
    </>
  ),
};

export function LoanScene({ name, className = "" }: { name: SceneName; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 400 250" className={className} preserveAspectRatio="xMidYMax meet">
      {scenes[name]}
      <path d="M8 233H392" className="stroke-art-line" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
