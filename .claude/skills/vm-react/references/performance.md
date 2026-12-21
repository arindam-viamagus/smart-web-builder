# React Performance Reference

## (Adapted for Viamagus Stack)

## Table of Contents

1. [CRITICAL: Eliminating Waterfalls](#1-critical-eliminating-waterfalls)
2. [CRITICAL: Bundle Size Optimization](#2-critical-bundle-size-optimization)
3. [HIGH: Re-render Optimization](#3-high-re-render-optimization)
4. [MEDIUM: Rendering Performance](#4-medium-rendering-performance)
5. [LOW-MEDIUM: JavaScript Performance](#5-low-medium-javascript-performance)
6. [Profiling Tools](#6-profiling-tools)
7. [Memory & Browser Health Monitoring](#7-memory--browser-health-monitoring)

---

## 1. CRITICAL: Eliminating Waterfalls

### Parallel Data Fetching

```tsx
// ❌ Waterfall
const user = await getUser(id);
const posts = await getPosts(user.id);
const settings = await getSettings(id);

// ✅ Parallel with Promise.all
const [user, posts, settings] = await Promise.all([getUser(id), getPosts(id), getSettings(id)]);
```

### Parallel Service Calls (Project Pattern)

```tsx
// ✅ Parallel data fetching with service layer
const loadDashboardData = async () => {
  const [projects, sessions, stats] = await Promise.all([
    ProjectService.getProjects(),
    SessionService.getSessions(),
    DashboardService.getStats(),
  ]);
  dispatch({
    type: ActionType.SET_DATA_CHANGE,
    payload: { name: "projects", value: projects.data },
  });
  dispatch({
    type: ActionType.SET_DATA_CHANGE,
    payload: { name: "sessions", value: sessions.data },
  });
  dispatch({ type: ActionType.SET_DATA_CHANGE, payload: { name: "stats", value: stats.data } });
};
```

### Suspense to Stream Content [R18+R19]

```tsx
<div>
  <Suspense fallback={<UserSkeleton />}>
    <UserCard userId={id} />
  </Suspense>
  <Suspense fallback={<PostsSkeleton />}>
    <PostsList userId={id} />
  </Suspense>
</div>
```

---

## 2. CRITICAL: Bundle Size Optimization

### Direct Imports (No Barrel Files from Libraries)

```tsx
// ❌ Imports entire lodash (70KB+)
import { debounce } from "lodash";
// ✅
import debounce from "lodash/debounce";

// PrimeReact imports are already direct
import { Button } from "primereact/button";
import { DataTable } from "primereact/datatable";
```

### Dynamic Imports for Heavy Components

```tsx
const ChartComponent = lazy(() => import("./HeavyChart"));
const MermaidDiagram = lazy(() => import("component/CardMermaidDiagram/CardMermaidDiagram"));
```

### Defer Third-Party Scripts

```tsx
// ✅ Load analytics after hydration
useEffect(() => {
  import("./analytics").then(({ initAnalytics }) => initAnalytics());
}, []);
```

### Bundle Analysis

```bash
npx vite-bundle-visualizer        # Vite
npx bundlephobia <package-name>   # Check package cost
```

---

## 3. HIGH: Re-render Optimization

### Use Fine-Grained Redux Selectors

```tsx
// ❌ Subscribes to entire slice -- re-renders on ANY slice change
const project = useAppSelector((state) => state.project);

// ✅ Subscribe to specific field only
const selectedProject = useAppSelector((state) => state.project.selectedProject);
const projectName = useAppSelector((state) => state.project.selectedProject?.name);
```

### Memoize Expensive Components

```tsx
const ExpensiveTable = React.memo(({ data, onSort }: TableProps) => {
  // heavy render
});

// ✅ Stable callback for memoized children
const handleSort = useCallback((column: string) => {
  setSortConfig({ column, direction: "asc" });
}, []);
```

### Primitive Dependencies in Effects

```tsx
// ❌ Object ref changes every render
const config = { endpoint: apiUrl, timeout: 5000 };
useEffect(() => {
  fetchData(config);
}, [config]);

// ✅ Use primitive
useEffect(() => {
  fetchData({ endpoint: apiUrl, timeout: 5000 });
}, [apiUrl]);
```

### Lazy State Initialization

```tsx
// ❌ Runs on every render
const [state, setState] = useState(computeExpensive());
// ✅ Runs only once
const [state, setState] = useState(() => computeExpensive());
```

### startTransition for Non-Urgent Updates [R18+R19]

```tsx
const [isPending, startTransition] = useTransition();

const handleFilterChange = (filter: string) => {
  startTransition(() => {
    setActiveFilter(filter);
    setFilteredData(applyFilter(allData, filter));
  });
};
```

---

## 4. MEDIUM: Rendering Performance

### Static JSX Outside Components

```tsx
// ✅ Hoist to module level -- not re-created on render
const TABLE_COLUMNS = [
  { key: "name", label: "Name" },
  { key: "status", label: "Status" },
] as const;
```

### Use Ternary, Not && for Conditionals

```tsx
// ❌ Renders "0" if count is 0
{
  count && <Badge>{count}</Badge>;
}
// ✅
{
  count > 0 ? <Badge>{count}</Badge> : null;
}
```

### Virtualize Long Lists

```tsx
import { FixedSizeList } from "react-window";

<FixedSizeList height={600} itemCount={items.length} itemSize={50} width="100%">
  {({ index, style }) => <Row style={style} item={items[index]} />}
</FixedSizeList>;
```

### useMemo -- Only for Expensive Computations

```tsx
// ✅ Justified -- 50ms+ operation
const reportData = useMemo(() => {
  return generateComplexReport(rawData, dateRange, filters);
}, [rawData, dateRange, filters]);
```

---

## 5. LOW-MEDIUM: JavaScript Performance

### Map for Repeated Lookups

```tsx
// ✅ O(1) lookup
const userMap = useMemo(() => new Map(users.map((u) => [u.id, u])), [users]);
const getUser = (id: string) => userMap.get(id);
```

### Set for Membership Checks

```tsx
const ADMIN_ROLES = new Set(["super_admin", "admin", "moderator"]);
const isAdmin = ADMIN_ROLES.has(user.role); // O(1)
```

### Early Exit

```tsx
const handleSubmit = async (data: FormData) => {
  if (!data.email) return;
  if (!isValidEmail(data.email)) return showError("Invalid email");
  await submitForm(data);
};
```

---

## 6. Profiling Tools

### React DevTools Profiler

1. Open React DevTools -> Profiler tab
2. Record -> interact -> Stop
3. Look for: bars > 16ms, unexpected re-renders in flame graph

### Redux DevTools

Browser extension shows state tree, action history, and time-travel debugging.
Useful for identifying unnecessary dispatches and state shape issues.

### Chrome Performance Tab

Record -> interact -> Stop -> look for Long Tasks (>50ms blocks main thread)

### react-scan (Dev Mode)

Project includes `react-scan` for render performance analysis.
Highlights components that re-render unnecessarily.

---

## 7. Memory & Browser Health Monitoring

### BrowserHealthMonitor (src/util/BrowserHealthMonitor.ts)

Given the project's heavy SSE streaming usage, monitor memory:

```tsx
// Check heap size in DevTools Memory tab
performance.memory?.usedJSHeapSize;

// BrowserHealthMonitor tracks:
// - Memory snapshots (heap size, growth rate)
// - SSE connection statistics
// - Browser stats (tab count, device memory)
```

### Common Memory Leak Sources

- Components holding large arrays in state without cleanup
- SSE connections not closed on unmount
- Event listeners not removed in useEffect cleanup
- Intervals/timeouts not cleared

### Memory Leak Detection (src/util/memoryLeakDetection.ts)

```tsx
// The project includes a memoryLeakDetection utility
// Flag components that:
// - Accumulate data in state without bounds
// - Subscribe to events without unsubscribing
// - Hold references to detached DOM nodes
```

### Best Practices for SSE Components

```tsx
useEffect(() => {
  const source = SSEService.createSSESource(url, "POST", payload, headers);
  source.addEventListener("message", handleMessage);

  return () => {
    source.close(); // ✅ Always close on unmount
    source.removeEventListener("message", handleMessage);
  };
}, [url]);
```
