# Testing Reference

## Table of Contents

1. [Setup & Config](#setup--config)
2. [Component Testing (RTL)](#component-testing-rtl)
3. [Hook Testing](#hook-testing)
4. [Redux Store Mocking](#redux-store-mocking)
5. [What to Test vs Skip](#what-to-test-vs-skip)

---

## Setup & Config

### Vitest + RTL (Project uses Vite)

```ts
// vitest.config.ts
export default defineConfig({
  test: {
    environment: "jsdom",
    setupFiles: ["./src/unit-tests/setup.ts"],
    globals: true,
    css: true,
  },
});

// src/unit-tests/setup.ts
import "@testing-library/jest-dom";
import { server } from "./mocks/server";

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
```

### MSW for API Mocking

```ts
// src/test/mocks/handlers.ts
import { http, HttpResponse } from "msw";

export const handlers = [
  http.get("/api/projects", () => HttpResponse.json([{ id: "1", name: "Test Project" }])),
  http.post("/api/projects", async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json({ id: "2", ...body }, { status: 201 });
  }),
];

// src/test/mocks/server.ts
import { setupServer } from "msw/node";
import { handlers } from "./handlers";
export const server = setupServer(...handlers);
```

---

## Component Testing (RTL)

### Standard Test Template

```tsx
import { render, screen, fireEvent } from "@testing-library/react";

describe("ProjectCard", () => {
  const mockProject = { uid: "1", name: "Test Project", status: "active" };

  it("renders project name", () => {
    render(<ProjectCard project={mockProject} onSelect={jest.fn()} />);
    expect(screen.getByText("Test Project")).toBeInTheDocument();
  });

  it("calls onSelect with project uid when clicked", () => {
    const handleSelect = jest.fn();
    render(<ProjectCard project={mockProject} onSelect={handleSelect} />);
    fireEvent.click(screen.getByRole("button", { name: /Test Project/i }));
    expect(handleSelect).toHaveBeenCalledWith("1");
  });
});
```

### Testing with Providers (Redux Store)

```tsx
// test/utils/renderWithProviders.tsx
import { render } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import rootReducer from "slice/reducer/RootReducer";

export const renderWithProviders = (ui: React.ReactElement, preloadedState = {}) => {
  const store = configureStore({
    reducer: rootReducer,
    preloadedState,
  });
  return render(<Provider store={store}>{ui}</Provider>);
};
```

### Async Patterns

```tsx
it("loads and displays data", async () => {
  renderWithProviders(<ProjectList />);
  expect(screen.getByText(/loading/i)).toBeInTheDocument();
  await waitFor(() => {
    expect(screen.getByText("Test Project")).toBeInTheDocument();
  });
});

it("shows error on API failure", async () => {
  server.use(http.get("/api/projects", () => HttpResponse.error()));
  renderWithProviders(<ProjectList />);
  await waitFor(() => {
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });
});
```

---

## Hook Testing

```tsx
import { renderHook, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";

const ReduxWrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={testStore}>{children}</Provider>
);

it("returns project data after loading", async () => {
  const { result } = renderHook(() => useProjectData("test-uid"), { wrapper: ReduxWrapper });
  expect(result.current.loading).toBe(true);
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.data).toBeDefined();
});
```

---

## Redux Store Mocking

```tsx
// Create a fresh store per test -- avoids state bleed between tests
import { configureStore } from "@reduxjs/toolkit";
import rootReducer from "slice/reducer/RootReducer";

const createTestStore = (preloadedState = {}) =>
  configureStore({
    reducer: rootReducer,
    preloadedState,
  });

// Usage in tests
const store = createTestStore({
  auth: { isSessionExpired: false },
  common: { mode: "light", language: "en" },
});
```

---

## What to Test vs Skip

| Test                             | Priority   | Notes                    |
| -------------------------------- | ---------- | ------------------------ |
| Business logic in hooks          | **High**   | Core value, easy to test |
| User interactions (click, input) | **High**   | Tests real user flows    |
| API integration (with MSW)       | **High**   | Catches contract changes |
| Loading / error states           | **Medium** | Test at feature level    |
| Styling / visual appearance      | **Low**    | Use visual diff tools    |
| Implementation details           | **Never**  | Breaks on refactor       |

### Coverage Targets (Viamagus guideline)

- Hooks: > 80%
- Services/API layer: > 90%
- UI components: > 60%
- Utils: > 90%
