# React 18 / React 19 Compatibility Reference

## Table of Contents

1. [Version Feature Matrix](#version-feature-matrix)
2. [Hooks: What Changed](#hooks-what-changed)
3. [Server Components & RSC](#server-components--rsc)
4. [Concurrent Features](#concurrent-features)
5. [Migration Patterns R18 → R19](#migration-patterns-r18--r19)
6. [Viamagus Project Mapping](#viamagus-project-mapping)

---

## Version Feature Matrix

| Feature                            | React 18               | React 19                               |
| ---------------------------------- | ---------------------- | -------------------------------------- |
| `useTransition`                    | ✅                     | ✅                                     |
| `useDeferredValue`                 | ✅                     | ✅                                     |
| `useId`                            | ✅                     | ✅                                     |
| `useSyncExternalStore`             | ✅                     | ✅                                     |
| `use(promise)` hook                | ❌                     | ✅                                     |
| `use(context)` hook                | ❌                     | ✅ (replaces `useContext` in RSC)      |
| Server Components (RSC)            | ⚠️ Next.js only        | ✅ Native                              |
| Server Actions                     | ❌                     | ✅                                     |
| `ref` as prop (no forwardRef)      | ❌                     | ✅                                     |
| `document.title` via `<title>` tag | ❌                     | ✅ hoisted                             |
| `<meta>` / `<link>` tag hoisting   | ❌                     | ✅                                     |
| Improved error boundaries          | Basic                  | ✅ `onCaughtError` / `onUncaughtError` |
| `useOptimistic`                    | ❌                     | ✅                                     |
| `useFormStatus`                    | ❌                     | ✅                                     |
| Automatic batching                 | Opt-in via `flushSync` | ✅ Default everywhere                  |
| Strict Mode double-invoke          | Dev only               | Dev only (unchanged)                   |

---

## Hooks: What Changed

### `use()` Hook [R19 only]

Replaces `useContext` in Server Components and allows promise unwrapping:

```tsx
// [R18] - Client component only
import { useContext } from "react";
const theme = useContext(ThemeContext);

// [R19] - Works in Server Components AND Client Components
import { use } from "react";
const theme = use(ThemeContext);

// [R19] - Unwrap a promise (must be wrapped in Suspense)
const data = use(fetchUserData(userId)); // No async/await needed
```

**Always wrap `use(promise)` in `<Suspense>` with a fallback.**

### `forwardRef` → Ref as Prop [R19]

```tsx
// [R18] - Required forwardRef wrapper
const Input = forwardRef<HTMLInputElement, InputProps>((props, ref) => (
  <input {...props} ref={ref} />
));

// [R19] - ref is just a prop
const Input = ({ ref, ...props }: InputProps & { ref?: React.Ref<HTMLInputElement> }) => (
  <input {...props} ref={ref} />
);
```

**Write compat code that works in both:**

```tsx
// ✅ Compatible with R18 and R19
const Input = forwardRef<HTMLInputElement, InputProps>((props, ref) => (
  <input {...props} ref={ref} />
));
// forwardRef still works in R19, just no longer required
```

### `useOptimistic` [R19 only]

```tsx
// [R19] - Optimistic UI updates
const [optimisticMessages, addOptimisticMessage] = useOptimistic(messages, (state, newMessage) => [
  ...state,
  { text: newMessage, sending: true },
]);
```

**[R18] equivalent pattern:**

```tsx
// [R18] - Manual optimistic update
const [pendingItems, setPendingItems] = useState([]);
const handleSubmit = async (data) => {
  const tempId = crypto.randomUUID();
  setPendingItems((prev) => [...prev, { ...data, id: tempId, pending: true }]);
  try {
    await apiCall(data);
  } finally {
    setPendingItems((prev) => prev.filter((i) => i.id !== tempId));
  }
};
```

### `useFormStatus` [R19 only]

```tsx
// [R19] - Inside a form's child component
import { useFormStatus } from "react-dom";
const { pending, data, method, action } = useFormStatus();

// [R18] equivalent - pass loading state as prop or track via useState
```

---

## Server Components & RSC

### When RSC is Available

- **React 18**: Only via Next.js App Router (13.4+). Not available in Vite/CRA setups.
- **React 19**: Native, but still requires framework support (Next.js, Remix, custom RSC server).

### RSC Rules (applies to both)

```tsx
// ✅ Server Component (no 'use client' directive)
// Can: async/await, direct DB calls, access env vars, no useState/useEffect
async function UserProfile({ userId }: { userId: string }) {
  const user = await db.users.findById(userId);
  return <div>{user.name}</div>;
}

// ✅ Client Component
("use client");
import { useState } from "react";
function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount((c) => c + 1)}>{count}</button>;
}
```

**Viamagus context:** Most Viamagus projects use React without Next.js (Vite-based React).
RSC is NOT available unless the project explicitly uses Next.js App Router.
Confirm framework before using RSC patterns.

---

## Concurrent Features

### `useTransition` — Non-urgent State Updates [R18+R19]

```tsx
const [isPending, startTransition] = useTransition();

const handleSearch = (query: string) => {
  startTransition(() => {
    setSearchResults(computeExpensiveSearch(query));
  });
};
```

### `useDeferredValue` — Defer Expensive Renders [R18+R19]

```tsx
const deferredSearchQuery = useDeferredValue(searchQuery);

return (
  <div>
    <SearchInput value={searchQuery} onChange={setSearchQuery} />
    <ExpensiveResultsList query={deferredSearchQuery} />
  </div>
);
```

### Automatic Batching [R18+R19]

```tsx
// All of these batch automatically now (even in setTimeout/Promises)
setTimeout(() => {
  setCount((c) => c + 1);
  setFlag((f) => !f);
  // Only ONE re-render
}, 100);

// To opt OUT of batching:
import { flushSync } from "react-dom";
flushSync(() => setCount((c) => c + 1));
flushSync(() => setFlag((f) => !f));
```

---

## Migration Patterns R18 → R19

### Step 1: Update Dependencies

```bash
npm install react@19 react-dom@19
npm install --save-dev @types/react@19 @types/react-dom@19
```

### Step 2: Breaking Changes

```tsx
// ❌ R19 removed: ReactDOM.render
ReactDOM.render(<App />, document.getElementById("root"));

// ✅ R18+R19: Use createRoot
import { createRoot } from "react-dom/client";
createRoot(document.getElementById("root")!).render(<App />);
```

### Step 3: TypeScript Changes in R19

```tsx
// children is no longer implicit in FC — must be explicit
// ✅ R18+R19 compatible:
interface LayoutProps {
  title: string;
  children: React.ReactNode;
}
const Layout = ({ title, children }: LayoutProps) => {};
```

### Step 4: Strict Mode Behaviour

React 19 Strict Mode: mount → unmount → remount. Effects fire twice.
Ensure cleanup functions in `useEffect` are correct:

```tsx
useEffect(() => {
  const subscription = eventBus.subscribe(handler);
  return () => subscription.unsubscribe(); // ✅ Must clean up
}, []);
```

---

## Project Detection

All Viamagus React projects use Vite + React (no Next.js/RSC).

**To detect React version:**

```bash
cat package.json | grep '"react"'
```

**Current confirmed versions:**

- This project: React 18 (Vite + React SPA, no RSC)

**Framework note:** RSC is NOT available in Vite-based React setups.
Confirm framework before using any RSC patterns.
