---
name: vm-react
description: >
  Viamagus React skill. Use this skill whenever working on React (v18),
  Vite-based SPA builds, backend API integration (Node.js or Python),
  Redux Toolkit state management, PrimeReact UI components, Tailwind CSS
  styling, or any frontend work on Viamagus projects. Triggers on: building
  components, hooks, Redux slices, data fetching with Axios services,
  performance issues, bundle optimization, re-render debugging, TypeScript
  typing for React, testing React components, ConfigCat feature flags,
  i18n translations, SSE streaming, or authentication flows. Always use
  this skill -- do not rely on general React knowledge alone. This encodes
  Viamagus conventions and project-specific patterns.
---

# Viamagus React Skill

Skill encoding actual project conventions, architecture patterns, and
technology choices used across Viamagus React projects.

**Stack context:** React 18, Vite 5, Redux Toolkit + Redux Persist (encrypted),
PrimeReact 10.9, Tailwind CSS 4.1, Axios (BaseApiService pattern), TypeScript strict mode,
Vitest/RTL testing, ConfigCat feature flags, Sentry error tracking, i18next (en/es/fr/pt).

---

## React Version

This project uses **React 18** (`"react": "^18.0.0"` in package.json).

Key React 18 features in use: Concurrent opt-in, `useId`, `useTransition`, `useDeferredValue`, automatic batching, `Suspense` improvements.

---

## Routing Table

Load reference files **on-demand** based on task context. Do not load all at once.

| Task                                                          | Load Reference                                                     | When                                                                                    |
| ------------------------------------------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| Tailwind v4, theme tokens, `@theme` / `@utility` in this repo | `.claude/skills/tailwind-v4/SKILL.md`                              | Where CSS config lives; not a substitute for upstream Tailwind docs                     |
| Building components, pages/screens, hooks, state              | `.claude/skills/viamagus-react/references/components-and-hooks.md` | Component scaffolding, custom hooks, Redux slices, context                              |
| Performance issues, slow renders                              | `.claude/skills/viamagus-react/references/performance.md`          | Bundle size, waterfalls, re-render, profiling, memory                                   |
| Backend API calls from frontend                               | `.claude/skills/viamagus-react/references/api-patterns.md`         | Axios services, auth headers, controllers, SSE, feature flags                           |
| Testing React components                                      | `.claude/skills/viamagus-react/references/testing.md`              | Vitest, RTL, component tests, mocking                                                   |
| Generate code from Swagger / OpenAPI JSON                     | `.claude/skills/viamagus-react/references/swagger-codegen.md`      | User provides a Swagger URL or JSON; generate models, services, converters, controllers |

---

## Core Conventions (Always Apply)

> **Precedence over existing code.** These conventions and the reference docs are the source of truth. Some existing files (e.g. data-fetching hooks that call services directly, or interface-based models) do **not** match. When an existing file conflicts with this skill, **follow the skill — do not pattern-match off the existing file, and do not stop to ask which to follow; default to the skill.**

### File & Folder Structure

```
src/
├── @types/              # TypeScript ambient declarations (window.d.ts, common.d.ts)
├── action/              # Redux action type constants
├── asset/               # Styles, themes, images, static assets
├── browserStorage/      # Browser storage utility wrappers
├── component/           # 220+ reusable UI components (singular naming)
│   └── ComponentName/
│       └── ComponentName.tsx   # Default export, PrimeReact-based
├── context/             # React Context providers (ToastContext)
├── controller/          # Business logic controllers (extend BaseController)
├── hoc/                 # Higher-order components (withAuth, withAuthButton, withRouter)
├── hook/                # 70+ custom hooks (singular naming)
├── interface/           # TypeScript interfaces for services and components
├── lang/                # i18n translation files (en, es, fr, pt)
├── layout/              # Layout components (DefaultLayout, AuthLayout, OnboardingLayout)
├── locale/              # Locale configuration for PrimeReact
├── model/               # Data models (class-based, extend BaseModel)
├── reducer/             # useReducer-based reducers (BaseReducer pattern for forms)
├── routes.ts            # Route definitions with feature flag gating
├── service/             # API service classes (extend BaseApiService, Axios-based)
│   ├── Auth.service.ts  # Auth with interceptors and token refresh
│   ├── BaseApi.service.ts # Base class for all services
│   └── <domain>/        # Domain-grouped services (project/, session/, etc.)
├── slice/               # Redux Toolkit slices
│   ├── reducer/         # combineReducers (RootReducer, PersistedReducer)
│   └── selectors/       # Memoized Redux selectors
├── store.ts             # Redux store config with conditional persistence
├── thread/              # Web Worker utilities
├── util/                # Utility functions, constants, helpers
├── view/                # Page-level view components (route targets)
│   └── PageLogin/, home/, chat/, project/, etc.
└── i18n.js              # i18next initialization
```

### TypeScript Rules

- Strict mode always on
- Prefer `interface` over `type` for object shapes (ESLint enforced) — this applies to **component props and plain object shapes only**
- **Data models are the exception:** files in `model/` and `model/api/` are **class-based** (`extend BaseModel`; snake_case Spec classes) per `references/swagger-codegen.md`. Never make a model an `interface` just because the repo has interface-based types — the model layer is always classes.
- Never use `any` without justification -- use `unknown` + type guards
- Props interfaces: `ComponentNameProps`
- Always type event handlers: `React.ChangeEvent<HTMLInputElement>`
- Path aliases configured in `vite.config.ts` (not `@/` prefix):
  ```ts
  import BaseController from "controller/BaseController";
  import { useAppSelector } from "hook/redux";
  import AuthService from "service/Auth.service";
  import { ActionType } from "util/CommonConstant";
  ```

### Code Complexity Rules (Sonar)

Write new code so it never trips Sonar's nested-ternary or cognitive-complexity warnings. This applies to code you write, not a mandate to refactor existing code.

- **No nested ternaries** (Sonar S3358) — not in logic, not in JSX. Instead:
  - Logic: `if` / early `return`, or a lookup map (`Record<Status, string>`).
  - JSX: compute the branch into a variable above the `return`, or extract a small component / render helper that uses early returns.
  ```tsx
  // ❌ loading ? <Spinner/> : error ? <Error/> : <Board/>
  // ✅
  let content: React.ReactNode = <Board />;
  if (loading) content = <Spinner />;
  else if (error) content = <Error />;
  ```
- **Cognitive complexity ≤ 15 per function** (Sonar S3776). Keep functions flat:
  - Guard clauses and early returns instead of wrapping the body in `if`.
  - Nesting depth of `if` / `for` / `try` / `switch` at most 3 (Sonar S134); pull the inner block into a named helper.
  - Replace long `if`/`else if` / `switch` chains that map values with a lookup table.
  - Don't stack `&&` / `||` mixes in one condition — name it (`const isInactive = …`).
  - Loops with `break`/`continue` inside nested conditions count heavily; extract the loop body or use `find` / `some` / `filter`.
- When a component's render or a controller method grows branches, split it before it reaches the limit rather than after.

### Import Rules

- Use Vite path aliases -- no deep relative imports (`../../../`)
- Available aliases: `action`, `asset`, `component`, `browserStorage`, `context`,
  `layout`, `hoc`, `hook`, `i18n`, `lang`, `locale`, `routes`, `service`,
  `util`, `view`, `reducer`, `slice`, `controller`, `model`, `thread`
- PrimeReact imports are direct:
  ```ts
  import { Button } from "primereact/button";
  import { InputText } from "primereact/inputtext";
  import { Dialog } from "primereact/dialog";
  ```
- No barrel imports from external libraries (kills tree-shaking)

### State Management Decision Tree

```
Local UI state only?              -> useState
Derived from props/state?         -> useMemo (no new state)
Form state with complex updates?  -> useReducer (BaseReducer pattern in reducer/)
Shared across siblings?           -> Lift state up
Cross-feature global state?       -> Redux Toolkit slice (src/slice/)
Persisted across sessions?        -> Redux Persist (encrypted, multiple backends)
Feature flag gated?               -> ConfigCat via useConfigCat hook
```

### Backend API Integration

- All API calls go through `service/` classes extending `BaseApiService`
- Services use Axios with auth headers via `HelperService`
- Business logic lives in `controller/` classes extending `BaseController`
- Controllers use `useReducer` dispatch for local form state management
- SSE streaming uses `SSEService` for real-time data
- See `references/api-patterns.md` for complete patterns

### Styling

- **Tailwind CSS** is the primary styling approach (README: "Strictly use tailwind for styling")
- **PrimeReact** components for UI elements (buttons, inputs, dialogs, tables, etc.)
- Custom CSS only in `src/asset/custom.css` using `@apply` modifier
- Use `classnames` library for conditional class application
- Dark/Light/System theme via Redux `CommonSlice` + HTML class-based detection
- Icons: Always use the `<Icon/>` component from `component/Icon/Icon` for all icons. The project uses **Phosphor Icons** via a centralized registry (`iconRegistry.ts`). Never import icons directly from `@phosphor-icons/react`, `lucide-react`, or any other icon library.
- **Library styling rules (docs + tooling, not duplicated here):**
  - For **Tailwind** syntax, canonical class forms, arbitrary values, and v4 features,
    treat the **official Tailwind CSS v4 docs** (`https://tailwindcss.com/docs`) as
    the source of truth — do not maintain long per-syntax lists in this skill.
  - When the editor / Tailwind language service offers
    **`suggestCanonicalClasses`** (or similar) refactors, **prefer accepting** them if
    they match the project’s Tailwind version and still read correctly for the utility.
  - **Project-specific** Tailwind setup (CSS-first config, theme tokens, custom
    `@utility` helpers) lives in the **`tailwind-v4`** skill — load that skill for
    _this repo’s_ CSS entry points and tokens, not for recopying all Tailwind rules.
  - For **PrimeReact** APIs, props, and theming, use the **PrimeReact** documentation
    for the version in `package.json` rather than inventing or freezing rules here.

---

## Quick Decisions

| Situation                      | Answer                                                                    |
| ------------------------------ | ------------------------------------------------------------------------- |
| `useEffect` for data fetching? | Yes -- project uses Axios service calls in hooks/controllers              |
| Class components?              | No -- functional only (except ErrorBoundary)                              |
| Default exports?               | Yes for components, services, controllers, models. Named for hooks, utils |
| Inline styles?                 | No -- Tailwind classes + PrimeReact component styling                     |
| `&&` for conditional render?   | Ternary preferred for falsy-zero safety (`count > 0 ? <X/> : null`)       |
| Prop drilling >2 levels?       | Extract to Redux slice or Context                                         |
| `console.log` in production?   | Stripped by Terser (drop_console in vite.config.ts)                       |
| Form validation?               | `simple-react-validator` via `useValidation` hook                         |
| Feature gating?                | ConfigCat flags via `useConfigCat` hook or `HelperService`                |
| i18n translations?             | `useTranslation()` from `react-i18next`                                   |

---

## Service -> Controller -> Component Architecture

```
View (src/view/)
  |-- uses Controller (src/controller/)
        |-- dispatches to useReducer (local form state)
        |-- calls Service (src/service/)
              |-- makes Axios HTTP request to backend
```

**1. Services** (`src/service/`) -- HTTP layer

- Extend `BaseApiService`
- Singleton exports: `export default new XxxService()`
- Methods: `makeGetRequestWithAuth`, `makePostRequestWithAuth`, etc.

**2. Controllers** (`src/controller/`) -- Business logic

- Extend `BaseController`
- Accept `dispatch` from `useReducer` in constructor
- Handle form state, validation, API orchestration

**3. Models** (`src/model/`) -- Data shape

- Class or interface-based, extend `BaseModel`
- Used for typing API responses and Redux state

**4. HOCs** (`src/hoc/`) -- Cross-cutting concerns

- `withAuth` -- ACL-based field/component access control
- `withAuthButton` -- Button-level authorization
- `withRouter` -- Legacy router prop injection

---

## Key Technologies

| Technology                | Usage                 | Key Files                                                     |
| ------------------------- | --------------------- | ------------------------------------------------------------- |
| PrimeReact 10.9           | Primary UI library    | Component props/imports                                       |
| Tailwind CSS 4.1          | Custom styling        | className strings, `src/asset/`                               |
| Redux Toolkit             | Global state          | `src/slice/`, `src/store.ts`                                  |
| Redux Persist             | Encrypted persistence | `src/slice/reducer/PersistedReducer.ts`                       |
| ConfigCat                 | Feature flags         | `src/service/ConfigCatService.ts`, `src/hook/useConfigCat.ts` |
| Sentry                    | Error tracking        | `src/util/Sentry.util.ts`                                     |
| i18next                   | i18n (en/es/fr/pt)    | `src/i18n.js`, `src/lang/`                                    |
| SSE (sse.js)              | Real-time streaming   | `src/service/SSE.service.ts`                                  |
| Auth0 / Azure AD / Google | Authentication        | `src/service/Auth.service.ts`                                 |
| Chart.js + ECharts        | Dual charting         | Chart components in `src/component/`                          |
| ReactFlow                 | Node graphs           | `src/component/FilterChainFlow/`                              |
| Mermaid                   | Diagrams              | `src/hook/useMermaidRenderer.ts`                              |
| Framer Motion             | Animations            | Various components                                            |
| simple-react-validator    | Form validation       | `src/hook/useValidation.ts`                                   |
| classnames                | Conditional CSS       | Throughout components                                         |
| BrowserHealthMonitor      | Memory monitoring     | `src/util/BrowserHealthMonitor.ts`                            |
| CSRF Protection           | Security              | `src/util/CSRFProtection.util.ts`                             |

---

## Multi-Skill Workflows

**New Feature (Web):**
`components-and-hooks.md` -> `api-patterns.md` -> `testing.md` -> `performance.md`

**Performance Debugging:**
`performance.md` -> `components-and-hooks.md` (re-render section)

**Feature Flag Gated Feature:**
`api-patterns.md` (ConfigCat section) -> `components-and-hooks.md` -> `testing.md`

---

## Checkpoint Mode

**Activation:** When a task involves a multi-step implementation plan (more than one distinct file or layer being changed), ask the user before writing any code: _"This looks like a multi-step task. Do you want checkpoint mode on? (After each step I'll run `vm-code-reviewer` on the changed files before continuing.)"_ Proceed without checkpoints if they decline.

**Protocol (when active):**

1. **Plan phase** — break the work into explicit numbered steps and show the full plan to the user before writing any code.
2. **Per-step loop** — for each step:
   a. Implement the step (write/edit files).
   b. **Stop** — invoke `Skill("vm-code-reviewer")` scoped to only the files changed in this step.
   c. If the review finds any `ERROR` or `WARNING` findings: fix them now, then re-run the review before moving on.
   d. Log a one-line checkpoint summary: `✅ Step N complete — review: X errors, Y warnings, proceeding`.
   e. Only then proceed to step N+1.
3. **Final pass** — after all steps, run `Skill("vm-react-architectural-review")` on the full diff.

**Scope constraint:** reviewer skills are scoped strictly to the files touched in that step — do not review unrelated files or flag pre-existing issues outside the diff.
