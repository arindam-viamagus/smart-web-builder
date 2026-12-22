"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Description } from "./describe";
import { Inspector } from "./Inspector";

// Copies text to the clipboard. Tries the older copy command first, because some
// embedded browsers (such as Claude's built-in browser) deny the Clipboard API.
async function copyText(text: string): Promise<boolean> {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  // While a dialog is open, everything outside it is inert and can't be copied from.
  (document.querySelector("dialog[open]") ?? document.body).appendChild(ta);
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
// 2. Hold Option/Alt to highlight any text, picture or part of a page (Inspector);
//    click it to copy a description to paste into Claude.
export function DraftLayer() {
  const router = useRouter();
  const lastSha = useRef<string | null>(null);
  const [status, setStatus] = useState<string>("Watching the draft for changes");
  const [copied, setCopied] = useState<{ short: string; full: string; ok: boolean } | null>(null);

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

  const onPick = useCallback(async ({ short, full }: Description) => {
    const ok = await copyText(full);
    setCopied({ short, full, ok });
    return ok;
  }, []);

  return (
    <>
      <Inspector onPick={onPick} />
      {/* Sticky, not fixed: stays at the bottom of the screen, but sits below the footer at the end of the page. */}
      <div data-draft-layer className="sticky bottom-0 z-50 flex flex-wrap items-center justify-between gap-2 bg-surface-inverse-strong px-4 py-2 text-xs text-white">
        <span>
          <strong>Draft preview</strong> · {status}
        </span>
        <span>
          {copied ? (
            copied.ok ? (
              <>
                Copied <code className="rounded bg-white/15 px-1">{copied.short}</code>; paste it into Claude
              </>
            ) : (
              <>
                Couldn&apos;t copy. Select this and paste it into Claude:{" "}
                <code className="block select-all whitespace-pre-wrap rounded bg-white/15 px-1">{copied.full}</code>
              </>
            )
          ) : (
            "Hold Option/Alt and point at anything, then click to copy its details for Claude"
          )}
        </span>
      </div>
    </>
  );
}
