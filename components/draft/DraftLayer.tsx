"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

// Copies text to the clipboard. Tries the older copy command first, because some
// embedded browsers (such as Claude's built-in browser) deny the Clipboard API.
async function copyText(text: string): Promise<boolean> {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  ta.remove();
  if (ok) return true;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

// Shown only on the draft preview deployment.
// 1. Polls the draft branch's latest commit and refreshes the page when it changes.
// 2. Click any block to outline it and copy a reference to paste into Claude.
export function DraftLayer() {
  const router = useRouter();
  const lastSha = useRef<string | null>(null);
  const [status, setStatus] = useState<string>("Watching the draft for changes");
  const [copied, setCopied] = useState<{ ref: string; ok: boolean } | null>(null);

  useEffect(() => {
    let stopped = false;
    async function poll() {
      try {
        const res = await fetch("/api/draft-version", { cache: "no-store" });
        if (res.ok) {
          const { sha, message } = await res.json();
          if (lastSha.current && sha !== lastSha.current) {
            setStatus(`Updated: ${message.split("\n")[0]}`);
            router.refresh();
          }
          lastSha.current = sha;
        }
      } catch {
        setStatus("Can't reach the draft right now; retrying");
      }
      if (!stopped) setTimeout(poll, 3000);
    }
    poll();
    return () => {
      stopped = true;
    };
  }, [router]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!e.altKey) return; // Alt/Option + click, so normal links still work
      const el = (e.target as HTMLElement).closest<HTMLElement>("[data-block]");
      if (!el) return;
      e.preventDefault();
      const ref = `[${el.dataset.block} #${el.dataset.blockIndex} · ${el.dataset.page}]`;
      document.querySelectorAll("[data-block-selected]").forEach((n) => n.removeAttribute("data-block-selected"));
      el.setAttribute("data-block-selected", "");
      copyText(ref).then((ok) => setCopied({ ref, ok }));
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return (
    <>
      <style>{`
        [data-block]:hover { outline: 1px dashed var(--color-focus); outline-offset: -1px; }
        [data-block-selected] { outline: 2px solid var(--color-focus) !important; outline-offset: -2px; }
      `}</style>
      <div className="fixed inset-x-0 bottom-0 z-50 flex flex-wrap items-center justify-between gap-2 bg-surface-inverse-strong px-4 py-2 text-xs text-white">
        <span>
          <strong>Draft preview</strong> · {status}
        </span>
        <span>
          {copied ? (
            copied.ok ? (
              <>
                Copied <code className="rounded bg-white/15 px-1">{copied.ref}</code>; paste it into Claude
              </>
            ) : (
              <>
                Couldn&apos;t copy. Type this into Claude:{" "}
                <code className="select-all rounded bg-white/15 px-1">{copied.ref}</code>
              </>
            )
          ) : (
            "Option/Alt + click a section to copy its reference for Claude"
          )}
        </span>
      </div>
    </>
  );
}
