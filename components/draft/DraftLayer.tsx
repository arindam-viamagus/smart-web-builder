"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { desktopSessionUrl, newSessionUrl, type Description } from "./describe";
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
//    click it to copy a description to paste into Claude, or to open a new
//    Claude session that already has it.
export function DraftLayer() {
  const router = useRouter();
  const lastSha = useRef<string | null>(null);
  const [status, setStatus] = useState<string>("Watching the draft for changes");
  const [copied, setCopied] = useState<{ info: Description; ok: boolean } | null>(null);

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

  const onPick = useCallback(async (info: Description) => {
    // The blank line keeps whatever is typed after pasting outside the code block.
    const ok = await copyText(`${info.full}\n\n`);
    setCopied({ info, ok });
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
        <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
          {copied ? (
            <>
              {copied.ok ? (
                <span>
                  Copied <code className="rounded bg-white/15 px-1">{copied.info.short}</code>; paste it into Claude, or
                </span>
              ) : (
                <span>
                  Couldn&apos;t copy. Select this and paste it into Claude:{" "}
                  <code className="block select-all whitespace-pre-wrap rounded bg-white/15 px-1">{copied.info.full}</code>
                </span>
              )}
              <a
                href={newSessionUrl(copied.info)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  if (!e.altKey) return;
                  // Option/Alt may still be held from picking; browsers would download the link.
                  e.preventDefault();
                  window.open(e.currentTarget.href, "_blank", "noopener,noreferrer");
                }}
                className="rounded bg-white px-3 py-1.5 font-semibold text-surface-inverse-strong hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Start a new Claude session<span className="sr-only"> (opens in a new tab)</span>
              </a>
              <a
                href={desktopSessionUrl(copied.info)}
                title="In the app, choose Cloud and this website's repository if they aren't selected"
                onClick={(e) => {
                  if (!e.altKey) return;
                  e.preventDefault();
                  window.location.href = e.currentTarget.href;
                }}
                className="rounded py-1.5 underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Open in desktop app
              </a>
            </>
          ) : (
            "Hold Option/Alt and point at anything, then click to copy its details for Claude"
          )}
        </span>
      </div>
    </>
  );
}
