# vm-react-performance-review

Performance review skill for **this** repo (NBUI / Viamagus React boilerplate), adapted from the generic `react-performance-review` skill (which targeted a different project's structure — `src/api/api.js` facade, `src/components/`, `react-virtuoso`, fetch-in-hook data access, React 18).

## What changed vs. the generic skill

| Topic           | Generic skill                    | This skill (project-accurate)                                                   |
| --------------- | -------------------------------- | ------------------------------------------------------------------------------- |
| Data layer      | fetch-in-hook / `src/api/api.js` | MVC: View → **Controller** → **Service**; fetch off the render path             |
| Re-render rules | generic memo advice              | Anchored to **PERF-001…008** (`viamagus-code-reviewer/references/`)             |
| Virtualization  | `react-virtuoso`                 | **`react-window`** / PrimeReact `VirtualScroller` in a `src/component/` wrapper |
| Lists threshold | > 100 items                      | **> 20 items** (PERF-003, ERROR)                                                |
| Redux           | not covered                      | Fine-grained selectors (PERF-006)                                               |
| UI source       | any components + lucide-react    | `src/component/` only; charts in `src/component/Charts/`                        |
| Styling cost    | generic                          | Tailwind **v4** semantic tokens; no static inline `style` (PERF-002)            |
| Bundle tooling  | generic                          | **Vite 6** + `vite-bundle-visualizer`, `React.lazy` route splitting             |
| React           | 18                               | **19** (automatic batching, `useTransition`/`useDeferredValue`)                 |
| Web Vitals      | generic `web-vitals`             | Project `web-vitals` v5; causes mapped to this app's patterns                   |

## Files

- `SKILL.md` — the review checklist, thresholds, and output format (the entry point).

## Authoritative order

`CLAUDE.md` → portal `CLAUDE.md` → `viamagus-react` skill → `viamagus-code-reviewer` PERF rules → this skill.

## Relationship

Complements `vm-react-architectural-review` (correctness/layering). Run both for major refactors; this skill owns the measurable performance dimension.
