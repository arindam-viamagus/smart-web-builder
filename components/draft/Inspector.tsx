"use client";

import { useEffect, useRef, useState } from "react";
import { describe, targetAt, type Description } from "./describe";

type Box = { top: number; left: number; width: number; height: number };
type Hover = { el: Element; box: Box; section: Box | null; info: Description };

const PINK = "#db2777";
const PINK_DARK = "#9d174d"; // behind the label's white text
const LABEL_SPACE = 64;
const LABEL_WIDTH = 424; // 26rem and a margin

const boxOf = (el: Element): Box => {
  const { top, left, width, height } = el.getBoundingClientRect();
  return { top, left, width, height };
};

const clearSelected = () =>
  document.querySelectorAll("[data-draft-selected]").forEach((n) => n.removeAttribute("data-draft-selected"));

// While Option/Alt is held, highlights whatever is under the pointer; a click
// hands its description to `onPick`. Only ever rendered on the draft preview.
export function Inspector({ onPick }: { onPick: (info: Description) => Promise<boolean> }) {
  const [hover, setHover] = useState<Hover | null>(null);
  const [copiedEl, setCopiedEl] = useState<Element | null>(null);
  const layer = useRef<HTMLDivElement>(null);
  const active = hover !== null;

  useEffect(() => {
    let pointer: { x: number; y: number } | null = null;
    let held = false;

    function update() {
      const target = held && pointer ? targetAt(pointer.x, pointer.y) : null;
      if (!target) return setHover(null);
      const section = target.el.closest("dialog, [data-block]");
      setHover({
        el: target.el,
        box: boxOf(target.el),
        section: section && section !== target.el ? boxOf(section) : null,
        info: describe(target),
      });
    }
    function hold(on: boolean) {
      if (held === on) return;
      held = on;
      document.documentElement.toggleAttribute("data-draft-inspect", on);
      if (!on) setCopiedEl(null);
      update();
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Alt") {
        e.preventDefault(); // Windows browsers would move focus to their menu
        hold(true);
      } else if (e.key === "Escape") {
        clearSelected();
      }
    }
    function onKeyUp(e: KeyboardEvent) {
      if (e.key !== "Alt") return;
      e.preventDefault();
      hold(false);
    }
    function onMove(e: MouseEvent) {
      pointer = { x: e.clientX, y: e.clientY };
      if (held !== e.altKey) hold(e.altKey); // the key may have been pressed outside this window
      else if (held) update();
    }
    function onLeave() {
      pointer = null;
      if (held) update();
    }
    const onBlur = () => hold(false);
    const onShift = () => {
      if (held) update();
    };

    // Keep links, buttons and text selection from reacting while picking.
    const inBar = (e: Event) => e.target instanceof Element && e.target.closest("[data-draft-layer]");
    function swallow(e: MouseEvent) {
      if (!e.altKey || inBar(e)) return;
      e.preventDefault();
      e.stopPropagation();
    }
    function onClick(e: MouseEvent) {
      if (!e.altKey || inBar(e)) return;
      swallow(e);
      const target = targetAt(e.clientX, e.clientY);
      if (!target) return;
      clearSelected();
      target.el.setAttribute("data-draft-selected", "");
      onPick(describe(target)).then((ok) => setCopiedEl(ok ? target.el : null));
    }

    const stop = new AbortController();
    const capture = { capture: true, signal: stop.signal };
    window.addEventListener("keydown", onKeyDown, capture);
    window.addEventListener("keyup", onKeyUp, capture);
    window.addEventListener("mousemove", onMove, capture);
    window.addEventListener("pointerdown", swallow, capture);
    window.addEventListener("mousedown", swallow, capture);
    window.addEventListener("click", onClick, capture);
    window.addEventListener("scroll", onShift, { ...capture, passive: true });
    window.addEventListener("resize", onShift, capture);
    window.addEventListener("blur", onBlur, { signal: stop.signal });
    document.documentElement.addEventListener("mouseleave", onLeave, { signal: stop.signal });
    return () => {
      stop.abort();
      document.documentElement.removeAttribute("data-draft-inspect");
    };
  }, [onPick]);

  // A popover sits in the browser's top layer, so it also shows over open dialogs.
  useEffect(() => {
    if (active) layer.current?.showPopover();
    else layer.current?.hidePopover();
  }, [active]);

  return (
    <>
      <style>{`
        [data-block]:hover { outline: 1px dashed var(--color-focus); outline-offset: -1px; }
        [data-draft-inspect] [data-block]:hover { outline: none; }
        [data-draft-inspect], [data-draft-inspect] * { cursor: crosshair !important; }
        [data-draft-selected] { outline: 2px solid ${PINK} !important; outline-offset: 2px !important; }
      `}</style>
      <div
        ref={layer}
        popover="manual"
        aria-hidden
        data-draft-layer
        className="pointer-events-none fixed inset-0 m-0 h-full max-h-none w-full max-w-none overflow-hidden border-0 bg-transparent p-0"
      >
        {hover && <Highlight hover={hover} copied={copiedEl === hover.el} />}
      </div>
    </>
  );
}

function Highlight({ hover: { box, section, info }, copied }: { hover: Hover; copied: boolean }) {
  const { innerWidth: vw, innerHeight: vh } = window;
  const bottom = box.top + box.height;

  // The label goes above, else below, else just inside the top of a very tall element.
  const vertical =
    box.top >= LABEL_SPACE
      ? { bottom: vh - box.top + 8 }
      : bottom + LABEL_SPACE + 40 <= vh
        ? { top: Math.max(bottom, 0) + 8 }
        : { top: Math.max(box.top, 0) + 8 };
  const horizontal =
    box.left > 8 && box.left + LABEL_WIDTH > vw
      ? { right: Math.max(vw - box.left - box.width - 4, 8) }
      : { left: Math.max(box.left - 4, 8) };

  return (
    <>
      {section && (
        <div className="absolute" style={{ ...section, outline: `1px dashed ${PINK}`, outlineOffset: -1, opacity: 0.7 }} />
      )}
      <div
        className="absolute rounded-md"
        style={{
          top: box.top - 4,
          left: box.left - 4,
          width: box.width + 8,
          height: box.height + 8,
          border: `2px solid ${PINK}`,
          background: `${PINK}1f`,
          boxShadow: `0 0 0 1px #ffffffb3, 0 0 0 5px ${PINK}26`,
        }}
      />
      <div
        className="absolute rounded-lg px-3 py-1.5 text-xs leading-snug text-white shadow-lg"
        style={{ ...vertical, ...horizontal, background: PINK_DARK, maxWidth: "min(26rem, calc(100vw - 1rem))" }}
      >
        <div className="flex items-center gap-2 whitespace-nowrap">
          <strong className="truncate">{info.components.join(" › ") || "Page"}</strong>
          <code className="rounded bg-white/20 px-1">{info.tag}</code>
        </div>
        <div className="truncate">{copied ? "✓ Copied. Paste it into Claude" : info.snippet || "Click to copy for Claude"}</div>
      </div>
    </>
  );
}
