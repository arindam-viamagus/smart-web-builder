import type { ReactNode } from "react";

function Stage({ at, from, to = 4, children }: { at: number; from: number; to?: number; children: ReactNode }) {
  return (
    <g className="stage" data-on={at >= from && at <= to}>
      {children}
    </g>
  );
}

// A home that goes up in four stages: plot, foundation, walls, finished.
// `stage` is how many stages are showing (1 to 4).
export function HouseStages({ stage }: { stage: number }) {
  const line = "stroke-art-line";
  return (
    <svg aria-hidden viewBox="0 0 520 440" className="h-auto w-full">
      <circle cx="424" cy="86" r="38" className="fill-art-sun" />
      <g className="fill-art-wall" opacity=".9">
        <path d="M60 96h74a16 16 0 0 0 0-32 26 26 0 0 0-48-8 20 20 0 0 0-26 40Z" />
      </g>
      <path d="M20 392H500" className={line} strokeWidth="4" strokeLinecap="round" />

      {/* 1. The plot */}
      <Stage at={stage} from={1} to={1}>
        <path d="M130 372H390" className="stroke-art-brick" strokeWidth="3" strokeDasharray="9 7" />
        <path d="M130 392V356M390 392V356M260 392V356" className="stroke-art-brick-dark" strokeWidth="8" strokeLinecap="round" />
        <path d="M150 350V214L260 132L370 214V350" className={`fill-none ${line}`} strokeWidth="2.5" strokeDasharray="8 8" strokeLinejoin="round" />
      </Stage>

      {/* 2. Foundation and columns */}
      <Stage at={stage} from={2}>
        <rect x="118" y="374" width="284" height="18" rx="3" className={`fill-art-shade ${line}`} strokeWidth="3" />
      </Stage>
      <Stage at={stage} from={2} to={2}>
        <g className={`fill-art-shade ${line}`} strokeWidth="3">
          <rect x="138" y="270" width="18" height="104" />
          <rect x="251" y="270" width="18" height="104" />
          <rect x="364" y="270" width="18" height="104" />
        </g>
        <path d="M143 270V246M151 270V240M256 270V242M264 270V248M369 270V240M377 270V246" className={line} strokeWidth="3" strokeLinecap="round" />
        <g className={`fill-art-brick ${line}`} strokeWidth="2.5">
          <rect x="426" y="374" width="32" height="18" />
          <rect x="458" y="374" width="32" height="18" />
          <rect x="442" y="356" width="32" height="18" />
        </g>
      </Stage>

      {/* 3. Walls */}
      <Stage at={stage} from={3} to={3}>
        <path d="M138 374V210H382V374Z" className={`fill-art-brick ${line}`} strokeWidth="3" />
        <path d="M140 230H380M140 250H380M140 270H380M140 290H380M140 310H380M140 330H380M140 350H380" className="stroke-art-wall" strokeWidth="2" opacity=".6" />
        <g className={`fill-art-shade ${line}`} strokeWidth="3">
          <rect x="164" y="250" width="54" height="50" />
          <rect x="302" y="250" width="54" height="50" />
          <rect x="234" y="288" width="52" height="86" />
        </g>
        <path d="M410 392V190M448 392V190M402 330H456M402 262H456M410 330L448 262M410 392L448 330" className="fill-none stroke-art-sun" strokeWidth="7" strokeLinecap="round" />
      </Stage>

      {/* 4. The finished home */}
      <Stage at={stage} from={4}>
        <path d="M138 374V206L260 114L382 206V374Z" className={`fill-art-wall ${line}`} strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M112 224 260 110 408 224" className="fill-none stroke-art-roof" strokeWidth="19" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="260" cy="186" r="20" className={`fill-art-glass ${line}`} strokeWidth="3" />
        <g className={`fill-art-glass ${line}`} strokeWidth="3">
          <rect x="164" y="246" width="54" height="54" rx="3" />
          <rect x="302" y="246" width="54" height="54" rx="3" />
        </g>
        <path d="M191 246V300M329 246V300M164 273H218M302 273H356" className={line} strokeWidth="2.5" />
        <path d="M158 304H224M296 304H362" className="stroke-art-brick" strokeWidth="9" strokeLinecap="round" />
        <rect x="232" y="280" width="56" height="94" rx="4" className={`fill-art-sun ${line}`} strokeWidth="3.5" />
        <circle cx="277" cy="330" r="4" className="fill-art-line" />
        <path d="M66 392V346" className="stroke-art-brick-dark" strokeWidth="7" strokeLinecap="round" />
        <circle cx="66" cy="318" r="34" className="fill-art-leaf" />
        <circle cx="84" cy="332" r="21" className="fill-art-leaf-light" />
        <path d="M456 392C462 340 460 300 448 258" className="fill-none stroke-art-brick-dark" strokeWidth="8" strokeLinecap="round" />
        <g className="fill-art-leaf">
          <path d="M448 258C426 236 402 242 388 262 410 252 430 254 448 258Z" />
          <path d="M448 258C436 228 412 218 394 228 418 232 436 244 448 258Z" />
          <path d="M448 258C458 226 482 216 502 226 478 232 462 244 448 258Z" />
          <path d="M448 258C470 240 496 246 508 268 486 256 466 254 448 258Z" />
        </g>
      </Stage>
    </svg>
  );
}
