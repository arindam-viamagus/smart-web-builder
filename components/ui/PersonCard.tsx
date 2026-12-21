"use client";

import { useRef, type ReactNode } from "react";

// A photo card that opens the person's biography in a native modal dialog
// (focus is trapped, Escape closes it, focus returns to the card).
export function PersonCard({ name, role, photo, bio }: { name: string; role: string; photo?: ReactNode; bio?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const card = (
    <>
      <div className="relative aspect-[4/5] overflow-hidden bg-surface-brand-soft">
        {photo ?? (
          <span aria-hidden className="grid h-full place-items-center text-5xl font-semibold text-line-strong">
            {name.charAt(0)}
          </span>
        )}
      </div>
      <div className="p-5 text-left">
        <p className="text-lg font-semibold leading-snug text-fg-heading">{name}</p>
        <p className="mt-1 text-sm text-fg-muted">{role}</p>
        {bio && <p className="mt-3 text-sm font-semibold text-action">Read profile <span aria-hidden>→</span></p>}
      </div>
    </>
  );
  const cardClass = "group block h-full w-full overflow-hidden rounded-card border border-line bg-surface shadow-card";

  if (!bio) return <div className={cardClass}>{card}</div>;

  return (
    <>
      <button type="button" onClick={() => ref.current?.showModal()} className={`${cardClass} transition-shadow hover:shadow-raised`} aria-haspopup="dialog">
        {card}
      </button>
      <dialog
        ref={ref}
        aria-label={name}
        onClick={(e) => e.target === ref.current && ref.current?.close()}
        className="m-auto w-[min(48rem,calc(100%-2rem))] rounded-card bg-surface p-0 text-fg shadow-raised backdrop:bg-surface-inverse-strong/60"
      >
        <div className="flex items-start justify-between gap-4 border-b border-line p-6">
          <div>
            <h2 className="text-xl font-semibold text-fg-heading">{name}</h2>
            <p className="mt-1 text-sm text-fg-muted">{role}</p>
          </div>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label="Close"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-xl leading-none text-fg-muted hover:bg-surface-subtle"
          >
            ×
          </button>
        </div>
        <div className="max-h-[70vh] overflow-y-auto p-6">{bio}</div>
      </dialog>
    </>
  );
}
