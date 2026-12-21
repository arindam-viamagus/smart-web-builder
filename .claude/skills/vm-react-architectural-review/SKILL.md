---
name: vm-react-architectural-review
description: >-
  Architectural review skill for this react application. Audits components,
  hooks, controllers, services, and models against this project's MVC data layer,
  src/component library + component freeze rules, PrimeReact-only-in-components rule,
  Tailwind v4 semantic tokens, React 19, and React Router v7 patterns. Use when reviewing
  code quality, refactoring, or ensuring project conventions are followed. Complements
  vm-react-performance-review.
context: fork
argument-hint: "[diff | path/glob to scope | (empty = whole codebase)]"
allowed-tools: Read, Grep, Glob, Bash
disallowed-tools: Write, Edit, MultiEdit, NotebookEdit
---

# vm-react-architectural-review

Architectural review tuned to **this** codebase. It enforces the project's MVC data layer and component-library rules — it does **not** assume a generic React app structure.

> **Authoritative sources, in order:** project `CLAUDE.md` → the portal's `src/view/[portal]/CLAUDE.md` → the `viamagus-react` skill → this skill. When a finding conflicts with those, defer to them. Do not infer architecture from surrounding legacy files — some hooks fetch directly or hold mock state and must **not** be used as templates.

## Project facts (verify, don't assume)

- React **19** + TypeScript + Vite, React Router **v7** (`react-router-dom`), PrimeReact 10, Tailwind CSS **v4**, Redux Toolkit.
- Entry: `src/index.tsx` already uses `createRoot`.
- Shared component library: `src/component/` (**singular**). Icons via `component/Icon`.
- Data layer: `src/model/`, `src/service/`, `src/controller/`, `src/view/`, `src/hook/`, `src/slice/`.

## When to Invoke

- Before merging significant component / controller / service / model changes
- During code review or refactoring
- When asked to "review React architecture", "check project patterns", "audit components"
- After adding a new screen, controller, service, or hook

## Section 0 — Project Standards (Pre-Check, highest priority)

### 0.1 MVC data layer: View → Controller → Service → backend

The data layer is **layered and class-based**. Data fetching flows View → Controller → Service, typed by Models.

**Check for:**

- ✅ Backend calls go through a **service** method (`makeGetRequestWithAuth`, etc.) on a class extending `BaseApiService`; services are singleton-exported.
- ✅ Business logic / API orchestration lives in a **controller** extending `BaseController`, driven by `dispatch` from a `useReducer`.
- ✅ Views instantiate a controller via `useMemo(() => new XController(state, dispatch), [])` and render from reducer state.
- ❌ `fetch()` or Axios called directly from a view or hook.
- ❌ Data-fetching logic written inline in a component instead of a controller/service.
- ❌ Hooks that replace the controller layer with ad-hoc fetch-in-hook access (legacy hooks do this — do not copy them).

```tsx
// ❌ WRONG: fetch in a view
function PageProjects() {
  useEffect(() => {
    fetch("/api/projects")
      .then((r) => r.json())
      .then(setRows);
  }, []);
}

// ✅ CORRECT: view → controller → service
const controller = useMemo(() => new ProjectListingController(dispatch), []);
useEffect(() => {
  controller.loadProjects();
}, []);
// ProjectListingController.loadProjects() calls ProjectListingApiService, maps via a converter,
// and dispatches state (setPageStatus / setErrorMessage / data).
```

### 0.2 Models are class-based (not interfaces)

**Check for:**

- ✅ Frontend models `extend BaseModel`; API request/response shapes live in `src/model/api/` (snake_case Spec classes).
- ✅ Converters map API ↔ frontend models.
- ❌ Replacing model classes with plain `interface`/`type` shapes.

> The "prefer `interface`" guidance applies to **component props and plain object shapes only** — never to the `model/` layer.

### 0.3 Compose UI only from `src/component/` (component freeze — HARD LOCK)

**Check for:**

- ✅ All interactive UI (inputs, buttons, tables, dialogs, sheets, nav, badges, charts) composed from `src/component/`. Icons from `component/Icon`; new icons registered in `src/component/Icon/iconRegistry.ts`.
- ✅ Components consumed through **published props only**.
- ❌ **PrimeReact / other UI libs imported in `src/view/`** — those stay inside `src/component/` implementations.
- ❌ Altering props, classNames, inline styles, CSS vars, internal markup, or behaviour of any `src/component/` component without explicit user instruction. `SideNav` is explicitly locked.
- ❌ Wrapping library components in extra divs that change sizing, or overriding their Tailwind classes with arbitrary values.
- ❌ Building a one-off substitute when no component matches.

> **Flag, don't resolve:** if a screen need can't be met by existing locked components/layouts, report the gap (route components via `src/specs/workflow/component-inventory.md`, layouts via `layout-inventory.md`). Do **not** build a workaround.

```tsx
// ❌ WRONG: PrimeReact in a view + customising a library component
import { Button } from "primereact/button"; // not allowed in src/view
<ButtonBox className="!bg-[#123456] !px-10" />; // overriding locked component

// ✅ CORRECT: use the library component via its props
import ButtonBox from "../../component/ButtonBox/ButtonBox";
<ButtonBox label="Save" variant="primary" size="large" onClick={onSave} />;
```

### 0.4 Tailwind v4 + semantic tokens (no hardcoded hex)

**Check for:**

- ✅ Tailwind utilities backed by **semantic tokens** (`bg-surface-primary`, `text-text-primary`) from `src/styles/theme.css`, or `var(--color-…)`.
- ❌ Hardcoded hex (`text-[#67615A]`, `bg-[#242321]`) or raw primitives in markup.
- ❌ Inline `style={{}}` for static values (allowed only for dynamic/computed values or a CSS var with no utility).

```tsx
// ❌ WRONG
<div className="text-[#67615A]" style={{ padding: "8px 12px" }} />
// ✅ CORRECT
<div className="text-text-muted px-3 py-2" />
// ✅ ACCEPTABLE (dynamic)
<div style={{ width: `${progress}%` }} className="bg-accent-primary h-2" />
```

### 0.5 State management

- ✅ View-local form state → `useReducer` in the controller. Local UI state (modal open) → `useState`.
- ✅ Genuinely global state only → Redux Toolkit (`src/slice/`).
- ❌ New Redux slices for view-local or single-feature state.

### 0.6 TypeScript & naming

- ✅ `.tsx` for components, `.ts` for utilities/hooks/types/models. `import type { … }` for type-only imports.
- ✅ `interface ComponentNameProps` above each component (props only — models stay class-based).
- ✅ Components PascalCase; hooks camelCase with `use` prefix; controllers/services/models as `XController.ts` / `XApiService.ts` / `XModel.ts`.
- ❌ `any` (use `unknown` and narrow). ❌ new `.jsx`/`.js`.

### 0.7 i18n (no hardcoded user-facing copy)

- ✅ User-facing strings via the project i18n layer (`useTranslation` / translation keys); `spec.md` absent → flag copy for designer.
- ❌ Hardcoded display text in views.
- See `.claude/rules/i18n-translation-patterns.md` and `memoized-i18n-patterns.md` when translation keys appear inside `useMemo`/`useEffect`/`useCallback`.

### 0.8 Routing (React Router v7)

- ✅ `useNavigate`, `useParams`, `useLocation` from `react-router-dom`; `LinkButton` for router links; lazy routes wrapped in `<Suspense>`.
- ❌ Direct `window.location` navigation; ❌ v5/v6-only patterns.

### 0.9 Specs governance

- When touching `src/specs/`, keep YAML frontmatter (`title`, `kind`, `code_path`, `spec_version`) in sync. See `spec-conformance` skill.

## Section 1 — React 19 Best Practices

### 1A. Root API & concurrent features

- ✅ `createRoot` in `src/index.tsx` (already present) — don't regress to `ReactDOM.render`.
- ✅ Automatic batching everywhere; remove any `unstable_batchedUpdates`.
- ✅ `useTransition` / `useDeferredValue` for non-urgent, expensive updates (large filtered lists).

### 1B. Suspense + Error Boundaries

- ✅ Granular `<Suspense>` boundaries around lazy routes/heavy components, wrapped by an error boundary.
- ❌ Single root Suspense that blocks the app; ❌ lazy component without a Suspense boundary.

### 2. State: colocation & derived values

- ✅ Compute derived values during render (or `useMemo`) instead of syncing via `useEffect`.
- ✅ Functional updates (`setX(prev => …)`) when new state depends on previous.
- ❌ `useEffect` purely to mirror props into state.

### 3. Effects & lifecycle

- ✅ Minimal, exhaustive deps (`react-hooks/exhaustive-deps`).
- ✅ Cleanup for subscriptions/timers/requests; `AbortController` for in-flight requests (also makes effects StrictMode-safe / idempotent).
- ✅ `useLayoutEffect` only for DOM measurement, never data fetching.
- ❌ Effect chains and event-driven logic in effects — put it in the handler / controller method.

### 4. Performance (correctness-level)

- ✅ Stable unique keys (entity `id`), not array index.
- ✅ Memoize only measured-expensive work; don't memoize trivial calculations.
- (Deep performance work → use `vm-react-performance-review`.)

### 5. Hooks

- ✅ Reusable UI/stateful logic only; may **wrap** a controller/service but must not become the data layer.
- ✅ `use` prefix, called at top level.

### 6. TypeScript integration

- ✅ Explicit prop interfaces; React event types (`React.ChangeEvent<HTMLInputElement>`), not DOM types.

### 7. Accessibility

- ✅ Prefer the library component's built-in semantics; for any custom scaffolding use semantic elements, keyboard handlers, and ARIA (`aria-label`, `aria-live`, `aria-expanded`).

### 8. Error handling

- ✅ Controllers surface errors via `setErrorMessage`/page status; views render an `AlertBox` / error state — build every state, not just the happy path.

## Review Process

**Scope (from the invocation argument):**

- _no argument_ → audit the whole codebase (`src/`).
- `diff` → audit only the working changes (`git diff` + staged; if empty, fall back to `git diff main...HEAD`).
- _path or glob_ → audit only matching files.

1. **Section 0 first** — MVC layering, class-based models, `src/component`-only UI + freeze, PrimeReact-not-in-views, Tailwind semantic tokens, state-management rules, naming, i18n, routing, specs.
2. **Identify file role** — view / controller / service / model / hook / slice / component — and check it against the right layer's rules.
3. **Map data flow** — confirm View → Controller → Service → backend, typed by Models with converters.
4. **Section 1 React 19** checks.
5. **Flag with `file_path:line`**, show current vs. recommended, explain **why**, tag the category.
6. **Prioritize**: Critical (bug / leak / layering violation / wrong file type / component freeze break) → High (missing convention / direct fetch / PrimeReact in view) → Medium (tokens, naming, derived-state) → Low (style).
7. **Actionable next steps**, including "stop and request design" when a component/layout gap is the real issue.

## Output Format

````markdown
# vm React Architectural Review

## Summary

- Files Reviewed: X
- Issues: Y (Z critical, A high, B medium, C low)

## Critical Issues

### [file_path:line]

**Issue**: …
**Current**:

```tsx
// current
```
````

**Recommended**:

```tsx
// fixed
```

**Why**: …
**Category**: MVC layering | Component freeze | PrimeReact-in-view | Tailwind tokens | State mgmt | TS | i18n | Routing | React 19

## High / Medium / Low Priority Issues

…

## ✅ Conventions Followed

- …

```

## Anti-Patterns to Flag (project-specific)

1. `fetch`/Axios in a view or hook → route through controller → service.
2. Data fetching inline in a component → move to a `BaseController` subclass.
3. Model written as `interface` instead of `extend BaseModel` (+ missing `model/api/` Spec / converter).
4. **PrimeReact (or other UI lib) imported in `src/view/`** → use `src/component/`.
5. Customising / wrapping / overriding a locked `src/component/` component → use published props; flag the gap.
6. Building a substitute for a missing component/layout → stop and request design.
7. Hardcoded hex / raw primitives / static inline styles → semantic Tailwind tokens.
8. New Redux slice for view-local state → `useReducer` in controller or `useState`.
9. Hardcoded user-facing copy → i18n.
10. `window.location` navigation → `useNavigate`; non-router links instead of `LinkButton`.
11. New `.jsx`/`.js` or missing prop interface or `any`.
12. `useEffect` to derive state; effect chains; missing `AbortController` cleanup.
13. Array index as list key.
14. Editing `src/specs/` without keeping frontmatter / `code_path` in sync.

## Relationship to Other Skills

- **`viamagus-react`** — authoritative project conventions (data layer, PrimeReact, Tailwind, i18n). This skill audits against it.
- **`vm-react-performance-review`** — deep performance (re-renders, bundle, Web Vitals). Use alongside this for major refactors.
- **`viamagus-code-reviewer`** — broad multi-category PR review.
- **`spec-conformance`** — when `src/specs/` files change.

**Workflow position**:
```

viamagus-react → [changes] → vm-react-architectural-review → vm-react-performance-review → spec-conformance

```

```
