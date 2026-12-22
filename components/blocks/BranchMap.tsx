"use client";

import { Fragment, useEffect, useId, useRef, useState, type PointerEvent } from "react";
import { branchPlace, type Branch } from "@/lib/blocks/branches";
import type { BranchMapBlock } from "@/lib/blocks/schemas";
import { INDIA_HEIGHT, INDIA_STATES, INDIA_WIDTH, projectIndia } from "@/lib/maps/india";
import { ButtonLink } from "./ButtonLink";
import { Section, SectionHeading } from "./Container";

const PIN_LENGTH = 44; // from the place to the middle of the pin's head, in map units
const PIN_HEAD = 17;
const PIN_GROW = 1.2; // how much the open pin grows
const PIN_BOX = { width: 2 * PIN_HEAD + 4, height: PIN_LENGTH + PIN_HEAD + 4 }; // the pin and its outline; the tip is 2 above the bottom

type Pin = Branch & { id: string; place: string; x: number; y: number };

const pinId = (state: string, place: string) => `${state}/${place}`;

/** Puts each branch on the map. Pins may overlap: the ones further south are in front. */
const placePins = (branches: Branch[]): Pin[] =>
  branches
    .map((b) => ({ ...b, id: pinId(b.state, branchPlace(b)), place: branchPlace(b), ...projectIndia(b.lat, b.lng) }))
    .sort((a, b) => a.y - b.y);

const percent = (v: number, of: number) => `${((v / of) * 100).toFixed(2)}%`;
const isMouse = (e: PointerEvent) => e.pointerType !== "touch";

// Where the branches are: a map of India with a pin on each one, and the same places
// written out, so nobody has to read the map. Pointing at a pin or a place shows its
// address; pointing at a state highlights it. A tap or the keyboard does the same.
export function BranchMap({ heading, body, action, states, branches }: Omit<BranchMapBlock, "type"> & { branches: Branch[] }) {
  const cardId = useId();
  const root = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [open, setOpen] = useState<{ id: string; kept: boolean } | null>(null); // kept: stays open after a click
  const [hoveredState, setHoveredState] = useState<string | null>(null);

  const pins = placePins(branches);
  const branchStates = new Set(states.map((s) => s.name));
  const openPin = pins.find((p) => p.id === open?.id);
  const lit = hoveredState ?? openPin?.state ?? null;

  const cancelClose = () => clearTimeout(timer.current);
  // A short wait, so the pointer can travel from the pin to the card.
  const closeSoon = () => {
    cancelClose();
    timer.current = setTimeout(() => setOpen((o) => (o?.kept ? o : null)), 220);
  };
  const show = (id: string, kept = false) => {
    cancelClose();
    setOpen((o) => (o?.id === id && o.kept ? o : { id, kept }));
  };
  const toggle = (id: string) => {
    cancelClose();
    setOpen((o) => (o?.id === id && o.kept ? null : { id, kept: true }));
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    const onPress = (e: globalThis.PointerEvent) => {
      const el = e.target as Element;
      if (!root.current?.contains(el) || !el.closest("button, a, [data-map-card]")) setOpen(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPress);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPress);
    };
  }, [open]);

  // After a click or tap, bring the card into view: on a phone the map is below the list.
  useEffect(() => {
    if (open?.kept) card.current?.scrollIntoView({ block: "nearest" });
  }, [open]);

  const triggers = (id: string) => ({
    "aria-expanded": open?.id === id,
    "aria-controls": open?.id === id ? cardId : undefined,
    onPointerEnter: (e: PointerEvent) => isMouse(e) && show(id),
    onPointerLeave: (e: PointerEvent) => isMouse(e) && closeSoon(),
    onFocus: () => show(id),
  });
  const stateHover = (name: string) => ({
    onPointerEnter: (e: PointerEvent) => isMouse(e) && setHoveredState(name),
    onPointerLeave: (e: PointerEvent) => isMouse(e) && setHoveredState(null),
  });

  return (
    <Section tone="deep">
      <div
        ref={root}
        className="grid items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16"
        onBlur={(e) => {
          if (e.relatedTarget && !root.current?.contains(e.relatedTarget)) setOpen(null);
        }}
      >
        <div>
          <SectionHeading inverse>{heading}</SectionHeading>
          {body && <p className="mt-5 max-w-lg text-lg leading-relaxed text-fg-inverse-muted">{body}</p>}
          <dl className="stagger mt-9 grid grid-cols-2 gap-x-8 border-b border-fg-inverse/15">
            {states.map((s) => (
              <div key={s.name} {...stateHover(s.name)} className="border-t border-fg-inverse/15 py-4">
                <dt className={`text-lg font-semibold transition-colors ${lit === s.name ? "text-highlight" : "text-fg-inverse"}`}>{s.name}</dt>
                <dd className="mt-1 text-[0.9375rem] text-accent-inverse">
                  {s.places.map((place, i) => {
                    const id = pinId(s.name, place);
                    return (
                      <Fragment key={place}>
                        {i > 0 && ", "}
                        {pins.some((p) => p.id === id) ? (
                          <button
                            type="button"
                            {...triggers(id)}
                            onClick={() => toggle(id)}
                            className={`py-0.5 underline decoration-dotted underline-offset-4 transition-colors hover:text-highlight ${open?.id === id ? "text-highlight" : ""}`}
                          >
                            {place}
                          </button>
                        ) : (
                          place
                        )}
                      </Fragment>
                    );
                  })}
                </dd>
              </div>
            ))}
          </dl>
          {action && (
            <div className="mt-9">
              <ButtonLink {...action} variant="highlight" />
            </div>
          )}
        </div>

        <div className="mx-auto w-full max-w-[34rem]">
          <div className="relative" style={{ aspectRatio: `${INDIA_WIDTH} / ${INDIA_HEIGHT}` }}>
            <svg
              role="img"
              aria-label={`Map of India showing our branches in ${states.map((s) => s.name).join(", ")}`}
              viewBox={`0 0 ${INDIA_WIDTH} ${INDIA_HEIGHT}`}
              className="absolute inset-0 h-full w-full overflow-visible"
            >
              <g className="stroke-surface-inverse-deep" strokeWidth="2" strokeLinejoin="round">
                {INDIA_STATES.map((s) =>
                  branchStates.has(s.name) ? (
                    <path
                      key={s.name}
                      d={s.d}
                      data-state={s.name}
                      data-lit={lit === s.name}
                      {...stateHover(s.name)}
                      className={`transition-[fill,fill-opacity] duration-200 ${lit === s.name ? "fill-accent-inverse" : lit ? "fill-accent-inverse/35" : "fill-accent-inverse/75"}`}
                    />
                  ) : (
                    <path key={s.name} d={s.d} className="fill-surface-inverse" />
                  ),
                )}
              </g>
              {/* The outline of the lit state, drawn last so its neighbours don't cover it. */}
              {INDIA_STATES.filter((s) => s.name === lit).map((s) => (
                <path key={s.name} d={s.d} className="pointer-events-none fill-none stroke-fg-inverse" strokeWidth="3" strokeLinejoin="round" />
              ))}
              <g className="pointer-events-none">
                {pins.map((p, i) => (
                  <circle key={p.id} cx={p.x} cy={p.y} r="17" className="pin-ring fill-none stroke-highlight" strokeWidth="5" style={{ animationDelay: `${i * 260}ms` }} />
                ))}
              </g>
            </svg>

            {/* Each pin is its own picture, so the open one can grow and come to the front smoothly. */}
            <div aria-hidden className="pointer-events-none absolute inset-0 isolate">
              {pins.map((p) => (
                <svg
                  key={p.id}
                  data-pin={p.id}
                  viewBox={`${-PIN_BOX.width / 2} ${2 - PIN_BOX.height} ${PIN_BOX.width} ${PIN_BOX.height}`}
                  className={`absolute origin-bottom motion-safe:transition-[scale,opacity] motion-safe:duration-200 ${p.id === open?.id ? "z-10" : ""} ${lit && lit !== p.state ? "opacity-45" : ""}`}
                  style={{
                    left: percent(p.x - PIN_BOX.width / 2, INDIA_WIDTH),
                    top: percent(p.y + 2 - PIN_BOX.height, INDIA_HEIGHT),
                    width: percent(PIN_BOX.width, INDIA_WIDTH),
                    scale: p.id === open?.id ? PIN_GROW : 1,
                  }}
                >
                  <path
                    d={`M0 0C-5-15-${PIN_HEAD}-26-${PIN_HEAD}-${PIN_LENGTH}a${PIN_HEAD} ${PIN_HEAD} 0 0 1 ${2 * PIN_HEAD} 0C${PIN_HEAD}-26 5-15 0 0z`}
                    className={`stroke-highlight-fg transition-[fill] duration-200 ${p.id === open?.id ? "fill-fg-inverse" : "fill-highlight"}`}
                    strokeWidth="3"
                    strokeLinejoin="round"
                  />
                  <circle cy={-PIN_LENGTH} r="6" className="fill-highlight-fg" />
                </svg>
              ))}
            </div>

            {pins.map((p) => {
              const below = p.y < INDIA_HEIGHT / 2;
              return (
                <Fragment key={p.id}>
                  <button
                    type="button"
                    aria-label={`${p.place}, ${p.state}: show the address`}
                    {...triggers(p.id)}
                    onClick={() => toggle(p.id)}
                    className="absolute aspect-square w-[5%] min-w-6 -translate-x-1/2 -translate-y-1/2 rounded-full"
                    style={{ left: percent(p.x, INDIA_WIDTH), top: percent(p.y - PIN_LENGTH, INDIA_HEIGHT) }}
                  />
                  {p.id === open?.id && (
                    <div
                      id={cardId}
                      ref={card}
                      data-map-card
                      role="group"
                      aria-label={`${p.name}, ${p.state}`}
                      onPointerEnter={cancelClose}
                      onPointerLeave={(e) => isMouse(e) && closeSoon()}
                      className="map-card absolute z-10 scroll-my-4 w-72 max-w-full -translate-x-1/2 rounded-card bg-surface p-5 text-fg shadow-raised"
                      style={{
                        left: `clamp(min(9rem, 50%), ${percent(p.x, INDIA_WIDTH)}, max(100% - 9rem, 50%))`,
                        ...(below ? { top: percent(p.y + 52, INDIA_HEIGHT) } : { bottom: percent(INDIA_HEIGHT - p.y + PIN_GROW * PIN_BOX.height + 8, INDIA_HEIGHT) }),
                      }}
                    >
                      <p className="text-xs font-semibold uppercase tracking-wide text-accent">{p.state}</p>
                      <p className="mt-1 text-lg font-semibold text-fg-heading">{p.name === p.place ? p.name : `${p.name}, ${p.place}`}</p>
                      <p className="mt-2 text-sm leading-relaxed text-fg-muted">{p.address}</p>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-block text-sm font-semibold text-action underline-offset-4 hover:underline"
                      >
                        Open in Google Maps <span aria-hidden>↗</span>
                      </a>
                    </div>
                  )}
                </Fragment>
              );
            })}
          </div>
          <p className="mt-5 text-center text-xs text-fg-inverse-muted">
            Map:{" "}
            <a href="https://indiamaphub.pages.dev" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
              India Map Hub
            </a>
            , DataMeet and Natural Earth, simplified (
            <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
              CC BY 4.0
            </a>
            )
          </p>
        </div>
      </div>
    </Section>
  );
}
