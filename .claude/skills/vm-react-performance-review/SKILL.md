---
name: vm-react-performance-review
description: >-
  Deep React performance review for this codebase. Audits
  rendering/re-render cost, memoization strategy, Effect patterns, list virtualization,
  Redux selector granularity, code splitting/bundle size, and Web Vitals — against this
  project's MVC data layer (View → Controller → Service), src/component library, React 19,
  and Vite 6 build. Use when investigating performance issues, optimizing, or reviewing
  for performance anti-patterns. Complements vm-react-architectural-review.
context: fork
argument-hint: "[diff | path/glob to scope | (empty = whole codebase)]"
allowed-tools: Read, Grep, Glob, Bash
disallowed-tools: Write, Edit, MultiEdit, NotebookEdit
---

# vm-react-performance-review

Performance review tuned to **this** codebase (NBUI / Viamagus React boilerplate). It assumes the project's MVC data layer and `src/component/` library — it does **not** assume a generic React app structure (no `src/api/api.js` facade, no fetch-in-hook data access, no lucide-react).

> **Authoritative sources, in order:** project `CLAUDE.md` → the portal's `src/view/[portal]/CLAUDE.md` → the `viamagus-react` skill → `viamagus-code-reviewer/references/performance-rules.md` (PERF-001…008) → this skill. When a finding conflicts with those, defer to them.

## Project facts (verify, don't assume)

- React **19** + TypeScript + **Vite 6**, React Router **v7** (`react-router-dom`), PrimeReact 10, Tailwind CSS **v4**, Redux Toolkit, `web-vitals` v5 available as a dependency.
- Entry: `src/index.tsx` uses `createRoot` (concurrent features available).
- Shared component library: `src/component/` (**singular**). Charts in `src/component/Charts/`. Icons via `component/Icon`.
- Data layer: `src/model/`, `src/service/` (`BaseApiService`), `src/controller/` (`BaseController` + `useReducer` dispatch), `src/view/`, `src/hook/`, `src/slice/`.
- Virtualization: **`react-window`** (`FixedSizeList`/`VariableSizeList`) or PrimeReact `VirtualScroller` (inside a `src/component/` wrapper). No `react-virtuoso` in this repo.

## When to Invoke

- Performance issues reported — slow rendering, laggy interactions, high load time
- Pre-release optimization, bundle-size concerns, failing Web Vitals (LCP/INP/CLS)
- React DevTools profiling revealed hotspots
- Keywords: "performance review", "optimize performance", "slow rendering", "re-renders", "bundle size", "Web Vitals", "virtualize list"

## Section 0 — Project-Aware Performance Rules (align with PERF-001…008)

These map to `viamagus-code-reviewer/references/performance-rules.md`. Honour the severities there.

### 0.1 Stable callbacks for memoized children (PERF-001, WARNING)

- ❌ Inline arrow functions in JSX event props passed to `React.memo`-wrapped `src/component/` components — new reference every render defeats the memo.
- ✅ `useCallback` (often with a functional state update to drop the dependency).

```tsx
// ❌ new function every render → ButtonBox re-renders
<ButtonBox label="Delete" onClick={() => handleDelete(item.id)} />;

// ✅ stable reference
const onDelete = useCallback(() => handleDelete(item.id), [item.id]);
<ButtonBox label="Delete" onClick={onDelete} />;
```

> `useCallback` only helps when the consumer is memoized or the function is a hook dependency. Don't wrap handlers that go to non-memoized elements.

### 0.2 No inline style objects without `useMemo` (PERF-002, WARNING)

- ✅ Prefer Tailwind **v4 semantic tokens** (`bg-surface-primary`, `text-text-primary`). Inline `style={{}}` only for genuinely dynamic values, and memoize the object if it feeds a memoized child.
- ❌ Hardcoded hex / raw primitives, and new static `style={{}}` objects each render.

```tsx
// ❌ new object every render
<ProgressBar style={{ width: w, height: h }} />;
// ✅ memoized dynamic object (or just Tailwind classes for static)
const barStyle = useMemo(() => ({ width: w, height: h }), [w, h]);
```

### 0.3 Virtualize lists > 20 items (PERF-003, ERROR)

- ❌ Mapping hundreds of rows to DOM nodes (alerts, projects, connections tables).
- ✅ `react-window` `FixedSizeList`/`VariableSizeList`, or PrimeReact `VirtualScroller` — used **inside** a `src/component/` wrapper (PrimeReact must not be imported in `src/view/`). Check whether `DataTable` already provides virtual scroll before adding a new mechanism.

```tsx
import { FixedSizeList } from "react-window";
<FixedSizeList height={600} itemCount={items.length} itemSize={48} width="100%">
  {({ index, style }) => <Row style={style} item={items[index]} />}
</FixedSizeList>;
```

### 0.4 `React.memo` for pure presentational components (PERF-004, INFO)

- ✅ Wrap pure presentational pieces that receive stable props and re-render with unchanged props in a hot path. Pair with 0.1/0.2 so the memo isn't defeated by fresh prop references.
- ❌ Memoizing components whose props change every render (no benefit).

### 0.5 `useMemo` only for genuinely expensive work (PERF-005, WARNING)

- ✅ Reserve `useMemo` for >~5ms work: large sorts/filters, data transforms, converter output, report/layout generation, chart datasets. Measure with `console.time` / `performance.measure` first.
- ❌ Memoizing trivial expressions (`a + b`, string concat, small maps) — overhead outweighs benefit.

### 0.6 Fine-grained Redux selectors (PERF-006, WARNING)

- ❌ Selecting a whole slice (`useAppSelector(s => s.project)`) → re-renders on any field change.
- ✅ Select the specific field(s) the component needs; use shallow-equal or memoized selectors for derived objects. Reserve Redux for genuinely global state (per project rules) — view-local state belongs in the controller's `useReducer`.

```tsx
// ❌ const project = useAppSelector((s) => s.project);
const projectName = useAppSelector((s) => s.project.selected?.name);
```

### 0.7 Correct, narrow effect dependencies (PERF-007, WARNING)

- ❌ Missing deps (stale closures) or over-broad deps — inline objects/arrays as deps cause infinite loops.
- ✅ Depend on primitives; satisfy `react-hooks/exhaustive-deps`. Cleanup with `AbortController` for in-flight requests (also StrictMode-safe).
- Remember: most data fetching should live in a **controller method**, not in a view effect (see Section 1).

### 0.8 Lazy-load heavy components & routes (PERF-008, INFO)

- ✅ Code-split route-level views and heavy components (charts, diagram/markdown renderers, editors) with `React.lazy`, wrapped in `<Suspense>`. Verify Vite chunking with the bundle visualizer.

```tsx
const ChartView = lazy(() => import("view/analytics/ChartView/ChartView"));
```

## Section 1 — Architecture-Driven Performance (project-specific)

Performance here is often an **architecture** problem, not a memo problem.

### 1.1 Keep data fetching in the controller, off the render path

- ✅ Orchestrate API calls in a `BaseController` method; dispatch results into reducer state once. Use `AbortController` and avoid redundant calls.
- ❌ `fetch`/Axios in a view/hook, or refetching on every render because the effect dep is an inline object — this is both an architecture violation **and** the most common perf bug here.
- ❌ Derived state synced via `useEffect` (extra render) — compute during render or `useMemo` from reducer state instead.

### 1.2 Don't break memo across the component boundary

- Converters and model mapping produce **new object identities** each call — memoize converted data in the controller/selector layer or `useMemo`, so memoized `src/component/` children aren't re-rendered needlessly.

### 1.3 Concurrent features for expensive view updates

- ✅ `useTransition` / `useDeferredValue` for non-urgent expensive updates (filtering large tables, search-as-you-type) so input stays responsive (helps INP).
- ✅ Automatic batching is on (React 19) — remove any `unstable_batchedUpdates`.

### 1.4 Stable list keys

- ✅ Entity `id` as key, never array index — index keys cause wasted reconciliation and state bugs on reorder.

### 1.5 Bundle size via Vite

```bash
npm run build
npx vite-bundle-visualizer
```

- Route-level `React.lazy` (PERF-008), import only needed members from heavy libs (chart/date libs), and check for duplicate deps. Charts live behind `src/component/Charts/` — lazy-load the chart view, not just the wrapper.

## Section 2 — Web Vitals (measured outcomes)

Use the project's `web-vitals` dependency.

```tsx
import { onCLS, onINP, onLCP } from "web-vitals";
onCLS(console.log);
onINP(console.log);
onLCP(console.log);
```

| Metric | Target  | Warning  | Critical | Common cause in this app                                                  |
| ------ | ------- | -------- | -------- | ------------------------------------------------------------------------- |
| LCP    | ≤ 2.5s  | 2.5–4s   | > 4s     | Large initial chunk (no route splitting), blocking API before paint       |
| INP    | ≤ 200ms | 200–500  | > 500ms  | Expensive filter/sort in handler, no `useTransition`, wide re-renders     |
| CLS    | ≤ 0.1   | 0.1–0.25 | > 0.25   | Skeleton size ≠ content, images without dimensions, late-inserted banners |

- **LCP:** route-level code splitting, fetch in controller after paint, use `Skeleton`/`Loader` from `src/component/`.
- **INP:** `useTransition`/`useDeferredValue`, debounce expensive work, virtualize lists (PERF-003), fine-grained selectors (PERF-006).
- **CLS:** size skeletons to match real content; reserve space for async banners/`AlertBox`.

## Review Process

**Scope (from the invocation argument):**

- _no argument_ → audit the whole codebase (`src/`).
- `diff` → audit only the working changes (`git diff` + staged; if empty, fall back to `git diff main...HEAD`).
- _path or glob_ → audit only matching files.

1. **Measure first.** Production build (`npm run build` + preview), React DevTools Profiler (record the slow interaction, read "why did this render"), bundle visualizer, Web Vitals. Dev mode (StrictMode, double-invoke) is slower — don't profile there.
2. **Identify file role** — view / controller / service / hook / slice / component — and check it against the right layer's perf rules.
3. **Walk PERF-001…008** for touched components/hooks, plus Section 1 architecture causes and Section 2 Web Vitals.
4. **Flag with `file_path:line`**, show current vs. recommended, include a measurement where possible, explain **why**, tag the PERF-id / category.
5. **Prioritize** by the rule severities: ERROR (e.g. PERF-003 non-virtualized large list, memory leak, refetch loop) → WARNING → INFO. Map to user impact (LCP/INP/CLS).
6. **Verify** — re-measure after fixes and report the delta.

## Output Format

````markdown
# vm React Performance Review

## Executive Summary

- Files Reviewed: X
- LCP: 4.2s → 1.8s (≤ 2.5s) ✅ | INP: 350 → 180ms ✅ | CLS: 0.15 → 0.05 ✅
- Bundle: 850 KB → 420 KB (-51%)
- Issues: Z error, A warning, B info

## Critical / ERROR

### [file_path:line] — PERF-003 Non-virtualized list (1,200 rows)

**Impact**: jank on scroll, high INP
**Current**:

```tsx
{
  items.map((i) => <Row key={i.id} item={i} />);
}
```

**Recommended**:

```tsx
<FixedSizeList height={600} itemCount={items.length} itemSize={48} width="100%">
  {({ index, style }) => <Row style={style} item={items[index]} />}
</FixedSizeList>
```

**Measurement**: 1,200 DOM nodes → ~20 visible
**Why / Category**: PERF-003

## WARNING / INFO

…

## ✅ Good practices observed

- …
````

## Anti-Patterns to Flag (project-specific)

1. Refetch loop: data fetched in a view effect with an inline-object dependency → move to a controller method with primitive deps + `AbortController` (PERF-007, Section 1.1).
2. Whole-slice Redux selection re-rendering a view → fine-grained selector (PERF-006).
3. Non-virtualized list > 20 rows → `react-window` / PrimeReact `VirtualScroller` in a `src/component/` wrapper (PERF-003).
4. Inline arrow / inline style object passed to a memoized `src/component/` child → `useCallback` / `useMemo` (PERF-001, PERF-002).
5. `useMemo`/`useCallback` on trivial work → remove (PERF-005).
6. Converter/model output recreated each render breaking child memo → memoize in controller/selector (Section 1.2).
7. Derived state synced via `useEffect` → compute during render / `useMemo`.
8. Heavy chart/editor/route loaded eagerly → `React.lazy` + `<Suspense>` (PERF-008).
9. Expensive filter/sort blocking input → `useTransition` / `useDeferredValue` (Section 1.3, INP).
10. Array index as list key (Section 1.4).
11. Skeleton/placeholder mismatched to content size → CLS.

## Relationship to Other Skills

- **`vm-react-architectural-review`** — correctness/layering (MVC, component freeze, tokens). Run it alongside this for major refactors.
- **`viamagus-code-reviewer`** — broad multi-category PR review; owns the canonical PERF-001…008 rule IDs this skill defers to.
- **`viamagus-react`** — authoritative project conventions.
- **`tailwind-v4`** — styling-cost questions (semantic tokens).

**Workflow position**:

```
viamagus-react → [changes] → vm-react-architectural-review → vm-react-performance-review → spec-conformance
```
