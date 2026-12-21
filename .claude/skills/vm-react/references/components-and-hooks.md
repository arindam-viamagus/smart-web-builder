# Components & Hooks Reference

## Table of Contents

1. [Component Patterns](#component-patterns)
2. [Page / View Component Patterns](#page--view-component-patterns)
3. [Custom Hooks](#custom-hooks)
4. [State Management](#state-management)
5. [Context Patterns](#context-patterns)
6. [Suspense & Error Boundaries](#suspense--error-boundaries)

---

## Component Patterns

### Folder Structure & File Naming

Every component lives in its own folder under `src/component/`:

```
src/component/
  AccessLevelPill/
    AccessLevelPill.tsx      # main component file
    package.json             # { "main": "AccessLevelPill.tsx" }
  AdvanceTable/
    AdvanceTable.tsx         # main component (folder's entry point)
    PageLinks.tsx            # co-located sub-components, one per file
    NextPageLink.tsx
    PrevPageLink.tsx
    package.json             # { "main": "AdvanceTable.tsx" }
```

**Conventions:**

- One folder per component, named in **PascalCase** matching the component.
- The main file is `<ComponentName>.tsx` — same name as the folder.
- **One component per file** — each `.tsx` file defines and default-exports a
  single component. Never declare two components in the same file; split a
  second component into its own sibling file.
- Sub-components used only by this component are co-located as sibling
  PascalCase `.tsx` files in the same folder (one component each, no nested
  `src/component` entry).
- Folders are flat — do not nest a component folder inside another's source.

### package.json (Folder Entry Point)

Each component folder includes a minimal `package.json` whose only job is to
declare the folder's entry file via the `main` field:

```json
{
  "main": "AccessLevelPill.tsx"
}
```

This lets consumers import the component by folder name instead of repeating it:

```tsx
import AccessLevelPill from "component/AccessLevelPill"; // resolves via package.json "main"
import AccessLevelPill from "component/AccessLevelPill/AccessLevelPill"; // explicit path also valid
```

Both forms work; the `package.json` form is preferred for the folder's primary
export. Sub-components are always imported by explicit path
(`component/AdvanceTable/PageLinks`).

**When creating a new component:**

1. Create `src/component/<ComponentName>/`.
2. Add `<ComponentName>.tsx` with a single default-exported component (see
   template below).
3. Add `package.json` with `{ "main": "<ComponentName>.tsx" }`.

The bare `component/...` import resolves because `tsconfig.json` sets
`"baseUrl": "./src"` and `vite.config.ts` aliases `component` to
`src/component` — keep both in sync if the alias ever changes.

### Standard Component Template

```tsx
interface ProjectCardProps {
  project: ProjectModel;
  onSelect: (uid: string) => void;
  isLoading?: boolean;
}

const ProjectCard = ({ project, onSelect, isLoading = false }: ProjectCardProps) => {
  const { t } = useTranslation();

  const handleClick = useCallback(() => {
    onSelect(project.uid);
  }, [project.uid, onSelect]);

  return (
    <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
      <h3 className="text-lg font-semibold">{project.name}</h3>
      <p className="text-sm text-gray-500">{project.description}</p>
      <Button
        label={t("common.select")}
        onClick={handleClick}
        loading={isLoading}
        className="mt-2"
      />
    </div>
  );
};

export default ProjectCard;
```

**Conventions:**

- Default exports for components
- Props interface above component
- PrimeReact for UI elements (`Button`, `InputText`, `Dialog`, etc.)
- Tailwind CSS for custom styling
- `useTranslation()` for i18n text
- `useCallback` for event handlers passed to children

### Compound Component Pattern

```tsx
const TableContext = React.createContext<TableContextType | null>(null);

const Table = ({ children, data }: TableProps) => (
  <TableContext.Provider value={{ data }}>
    <table>{children}</table>
  </TableContext.Provider>
);
Table.Header = ({ columns }: { columns: string[] }) => {
  /* ... */
};
Table.Body = () => {
  /* ... */
};
```

---

## Page / View Component Patterns

Page components are route-level views — they are mounted directly by the router,
not reused as UI primitives. They follow stricter naming and placement rules than
generic components.

### Naming

Every page component **must** be prefixed with `Page`:

```
PageDashboard   PageLogin   PageProjectList   PageDatasourceForm   Page403
```

Never omit the prefix for route-level views. Sub-components rendered only inside
a page do **not** get the `Page` prefix (e.g., `InvestigationRow`, `CanvasPanel`).

### Folder Structure

Each page lives in its own folder **directly under `src/view/`** — never nested
inside an organisational subdirectory like `client/`, `admin/`, etc.

```
src/view/
  PageDashboard/
    PageDashboard.tsx       # main page component (default export)
    CanvasPanel.tsx         # co-located sub-components, one per file
    InvestigationRow.tsx
    data.ts                 # page-local types, seed data, constants
    package.json            # { "main": "PageDashboard.tsx" }
  PageLogin/
    PageLogin.tsx
    package.json
  PageProjectList/
    PageProjectList.tsx
    package.json
```

**Rules:**

- Folder name = component name = file name (all three match, PascalCase).
- `package.json` with `{ "main": "<PageName>.tsx" }` is **required** in every page folder.
- Sub-components private to this page are co-located in the same folder (one component per file, no `Page` prefix).
- Page-local types, constants, and seed data go in a `data.ts` sibling — do **not** inline them in the page file.
- Shared data used by multiple pages goes in `src/view/data/` (e.g., `src/view/data/investigations.ts`).
- Do **not** nest a page folder inside another folder (`view/client/PageDashboard` is wrong; `view/PageDashboard` is correct).

### package.json (Folder Entry Point)

```json
{
  "main": "PageDashboard.tsx"
}
```

This lets the router import the page by folder name:

```tsx
// src/App.tsx — lazy route registration
const PageDashboard = React.lazy(() => import("view/PageDashboard"));
const PageLogin = React.lazy(() => import("view/PageLogin"));
```

### Page Component Template

```tsx
// src/view/PageDashboard/PageDashboard.tsx
import TopAppBar from "component/TopAppBar/TopAppBar";
import { useClientContext } from "layout/ClientLayout";
import CanvasPanel from "./CanvasPanel";
import { EMPTY_FILTERS } from "./data";

const PageDashboard = () => {
  const { toggleSidebar, projectLabel } = useClientContext();

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <TopAppBar
        breadcrumbs={[{ label: projectLabel, path: "/console" }, "Console"]}
        onSidebarToggle={toggleSidebar}
      />
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
        <CanvasPanel />
      </div>
    </div>
  );
};

export default PageDashboard;
```

**Conventions:**

- Default export, no named export.
- Page holds layout and top-level state only; extract sub-components as soon as a chunk of JSX becomes independently meaningful.
- One component per `.tsx` file — never declare two components in the same file.
- Import sub-components with relative paths (`./CanvasPanel`); import shared utilities via aliases (`component/...`, `layout/...`).

### When to create a new page

**Creating `src/view/PageFoo/`:**

1. Create the folder `src/view/PageFoo/`.
2. Add `PageFoo.tsx` with a single default-exported component.
3. Add `package.json` with `{ "main": "PageFoo.tsx" }`.
4. Register a lazy import and `<Route>` in `src/App.tsx`.
5. If the page has private sub-components, add them as sibling `.tsx` files.
6. If the page has local data/types, add `data.ts` as a sibling.

---

## Custom Hooks

### Data Fetching Hook (Axios Service Pattern)

```tsx
// Project uses direct Axios service calls, not React Query
export function useProjectData(projectUid: string) {
  const [data, setData] = useState<ProjectModel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!projectUid) return;
    setLoading(true);
    ProjectService.getProjectByUid(projectUid)
      .then((res) => setData(res.data))
      .catch((err) => setError(parseStandardAPIErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [projectUid]);

  return { data, loading, error };
}
```

### Debounced Value

```tsx
export const useDebounce = <T>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debouncedValue
}
```

### Local Storage (SSR-safe)

```tsx
export const useLocalStorage = <T>(key: string, initialValue: T) => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === "undefined") return initialValue
    try {
      const item = window.localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch {
      return initialValue
    }
  })

  const setValue = (value: T | ((val: T) => T)) => {
    const valueToStore = value instanceof Function ? value(storedValue) : value
    setStoredValue(valueToStore)
    if (typeof window !== "undefined") {
      localStorage.setItem(key, JSON.stringify(valueToStore))
    }
  }
  return [storedValue, setValue] as const
}
```

### Polling with Visibility

```tsx
// src/hook/usePollingWithVisibility.ts pattern
export const usePollingWithVisibility = (
  callback: () => void,
  intervalMs: number,
  enabled: boolean = true
) => {
  const isVisible = usePageVisibility();

  useEffect(() => {
    if (!enabled || !isVisible) return;
    const interval = setInterval(callback, intervalMs);
    return () => clearInterval(interval);
  }, [callback, intervalMs, enabled, isVisible]);
};
```

---

## State Management

### Redux Toolkit Slice (Viamagus standard for global state)

```tsx
// src/slice/AuthSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface IAuthState {
  isSessionExpired: boolean;
}

const initialState: IAuthState = {
  isSessionExpired: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setIsSessionExpired: (state, action: PayloadAction<boolean>) => {
      state.isSessionExpired = action.payload;
    },
  },
});

export const { setIsSessionExpired } = authSlice.actions;
export default authSlice.reducer;
```

### Typed Redux Hooks

```tsx
// src/hook/redux.ts
import { useDispatch, useSelector } from "react-redux";
import type { TypedUseSelectorHook } from "react-redux";
import type { RootState, AppDispatch } from "store";

// Use throughout app instead of plain useDispatch and useSelector
export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
```

### Redux Store Configuration

```tsx
// src/store.ts
import { configureStore } from "@reduxjs/toolkit";
import { persistStore } from "redux-persist";
import { persistedReducer } from "slice/reducer/PersistedReducer";
import rootReducer from "slice/reducer/RootReducer";

const shouldPersist = getEnvVariableValue("VITE_SHOULD_PERSIST") === "Y";

const store = configureStore({
  reducer: shouldPersist ? persistedReducer : rootReducer,
  middleware: [thunk],
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const persistor = shouldPersist ? persistStore(store) : null;
```

**Persistence options:** localStorage (default), sessionStorage, IndexedDB.
Encrypted via `redux-persist-transform-encrypt`.

### useReducer Pattern for Form State

```tsx
// src/reducer/ - For complex form state management
// BaseReducer action types:
// SET_DATA_CHANGE, SET_INPUT_CHANGE, SET_ERROR_MESSAGE,
// SET_OPERATION_TYPE, SET_VIEW_RENDER_STATUS, FORCE_UPDATE

const myFormReducer = (state: FormState, action: FormAction): FormState => {
  switch (action.type) {
    case ActionType.SET_INPUT_CHANGE:
      return {
        ...state,
        data: { ...state.data, [action.payload.name]: action.payload.value },
      };
    case ActionType.SET_ERROR_MESSAGE:
      return { ...state, errorMessage: action.payload };
    case ActionType.SET_VIEW_RENDER_STATUS:
      return { ...state, viewRenderStatus: action.payload };
    default:
      return state;
  }
};

// Usage with BaseController
const MyView = () => {
  const [state, dispatch] = useReducer(myFormReducer, initialState);
  const controller = useMemo(() => new MyController(dispatch), []);
  // controller.handleInputChange, controller.setPageStatus, etc.
};
```

---

## Context Patterns

### Typed Context with Guard Hook

```tsx
// src/context/ToastContext.tsx (actual project pattern)
interface ToastContextType {
  toastRef: React.RefObject<ToastRef | null>;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const toastRef = useRef<ToastRef | null>(null);
  return (
    <ToastContext.Provider value={{ toastRef }}>
      {children}
      <Toast position="top-right" ref={toastRef} />
    </ToastContext.Provider>
  );
};

// Guard hook -- throws if used outside provider
export const useToast = (): React.RefObject<ToastRef | null> => {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context.toastRef;
};
```

**Usage:**

```tsx
const toastRef = useToast();
toastRef.current?.show({ severity: "success", summary: "Saved!" });
```

---

## Suspense & Error Boundaries

### Standard Suspense Boundary

```tsx
const DashboardPage = lazy(() => import("./pages/DashboardPage"));

const App = () => (
  <Suspense fallback={<PageSkeleton />}>
    <DashboardPage />
  </Suspense>
);
```

### Error Boundary (still required via Class in R18/R19)

```tsx
class ErrorBoundary extends React.Component<
  {
    children: React.ReactNode;
    fallback: React.ReactNode;
    onError?: (e: Error, i: React.ErrorInfo) => void;
  },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    this.props.onError?.(error, info);
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}
```

### [R19] Enhanced Root Error Callbacks

```tsx
createRoot(document.getElementById("root")!, {
  onUncaughtError: (error, errorInfo) => console.error("Uncaught:", error),
  onCaughtError: (error, errorInfo) => console.warn("Caught:", error),
}).render(<App />);
```
