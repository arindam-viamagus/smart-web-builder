# Backend API Integration Patterns (Frontend)

## Table of Contents

1. [HTTP Client Setup (BaseApiService)](#http-client-setup-baseapiservice)
2. [Auth Headers & Token Management](#auth-headers--token-management)
3. [Service Class Pattern](#service-class-pattern)
4. [Controller Pattern](#controller-pattern)
5. [Error Handling & Interceptors](#error-handling--interceptors)
6. [SSE Streaming](#sse-streaming)
7. [ConfigCat Feature Flags](#configcat-feature-flags)
8. [Backend Cache Awareness](#backend-cache-awareness)

---

## HTTP Client Setup (BaseApiService)

All API services extend `BaseApiService` (`src/service/BaseApi.service.ts`).
Backends may be Node.js or Python -- the frontend pattern is the same.

```tsx
// service/BaseApi.service.ts
class BaseApiService {
  protected defaultLimit = 25

  getDefaultApiUrl(enabledOverride?: boolean) {
    // Supports runtime API URL override via ConfigCat flag
    const isChangeAPIURLEnabled = HelperService?.getConfigCatFlag(
      ConfigCatFeatureFlag.CHANGE_API_URL
    )
    if (isChangeAPIURLEnabled || enabledOverride) {
      const overriddenUrl = getLocalStorage("BASE_API_URL_OVERRIDDEN")
      if (overriddenUrl) return overriddenUrl
    }
    return getEnvVariableValue("VITE_BASE_API_URL")
  }

  // Auth variants (attach Bearer token via HelperService)
  makeGetRequestWithAuth(url: string, headers?: any, responseType?: any) { ... }
  makePostRequestWithAuth(url: string, body?: any, headers?: any, responseType?: any, signal?: AbortSignal) { ... }
  makePutRequestWithAuth(url: string, body?: any, headers?: any) { ... }
  makePatchRequestWithAuth(url: string, body?: any, headers?: any) { ... }
  makeDeleteRequestWithAuth(url: string, headers?: any) { ... }

  // Non-auth variants (for public endpoints)
  makeGetRequest(url: string, headers?: any) { ... }
  makePostRequest(url: string, body?: any, headers?: any) { ... }

  // Multipart form data (file uploads)
  makePostRequestWithAuthForMultiPartFormData(url: string, body?: any, headers?: any) { ... }

  // Generic config-based request
  axiosConfigWithAuth(url: string, method: HTTP_METHODS, headers?: any, data?: any, timeout?: number) { ... }
}
```

---

## Auth Headers & Token Management

Token management is handled by `HelperService` (`src/service/HelperService.ts`):

```tsx
// service/HelperService.ts (singleton)
class HelperService {
  getUserInfo() { /* reads from localStorage */ }

  getHeadersWithAuth() {
    return {
      Authorization: "Bearer " + this.getUserInfo().accessToken,
      "Content-Type": "application/json",
      "X-Client-Identifier": "web-app",
    }
  }

  getHeadersWithAuthWithMultipartFormData() {
    return {
      Authorization: "Bearer " + this.getUserInfo().accessToken,
      "Content-Type": "multipart/form-data",
    }
  }

  getHeaders() {
    return { "Content-Type": "application/json" }
  }

  // Feature flag access (non-React context)
  getConfigCatFlag(key: ConfigCatFeatureFlag) { ... }
}
export default new HelperService()
```

**Auth Flow:**

- Multiple providers supported: Auth0, Azure AD (MSAL), Google OAuth
- Token stored in localStorage, refreshed via `axios-auth-refresh` interceptor
- 401 responses trigger automatic token renewal in `Auth.service.ts`
- Request deduplication via CancelToken map

---

## Service Class Pattern

Each domain creates a service extending `BaseApiService`:

```tsx
// service/project/ProjectService.ts
import BaseApiService from "service/BaseApi.service";

class ProjectService extends BaseApiService {
  getProjects(params?: any) {
    return this.makeGetRequestWithAuth("/v1/project/list");
  }

  getProjectByUid(uid: string) {
    return this.makeGetRequestWithAuth(`/v1/project/${uid}`);
  }

  createProject(payload: CreateProjectDto) {
    return this.makePostRequestWithAuth("/v1/project", payload);
  }

  updateProject(uid: string, payload: UpdateProjectDto) {
    return this.makePutRequestWithAuth(`/v1/project/${uid}`, payload);
  }

  deleteProject(uid: string) {
    return this.makeDeleteRequestWithAuth(`/v1/project/${uid}`);
  }
}

export default new ProjectService();
```

**Conventions:**

- Always export as singleton: `export default new XxxService()`
- Group by domain in `service/` subdirectories (e.g., `service/project/`, `service/session/`)
- URL prefix comes from `getDefaultApiUrl()` -- no hardcoded base URLs

---

## Controller Pattern

Controllers (`src/controller/`) handle business logic between services and components.
They extend `BaseController` and dispatch to `useReducer` state:

```tsx
// controller/BaseController.ts
class BaseController {
  dispatch: any;
  isDemoMode: boolean;

  constructor(dispatch: any) {
    this.dispatch = dispatch;
    this.isDemoMode = !!getEnvVariableValue("VITE_IS_DEMO_MODE");
  }

  handleSetDataChange = (field: string, value: any) => {
    this.dispatch({ type: ActionType.SET_DATA_CHANGE, payload: { name: field, value } });
  };

  handleInputChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    this.dispatch({ type: ActionType.SET_INPUT_CHANGE, payload: { name, value } });
  };

  handleChange = (event: { value: string; target: { name: string } }) => {
    this.dispatch({
      type: ActionType.SET_INPUT_CHANGE,
      payload: { name: event.target.name, value: event.value },
    });
  };

  changePageMode = (operationType: OperationType) => {
    this.dispatch({ type: ActionType.SET_OPERATION_TYPE, payload: operationType });
  };

  setErrorMessage = (message: string) => {
    this.dispatch({ type: ActionType.SET_ERROR_MESSAGE, payload: message });
  };

  setPageStatus = (status: ViewRenderStatus) => {
    this.dispatch({ type: ActionType.SET_VIEW_RENDER_STATUS, payload: status });
  };
}
```

**Usage in components:**

```tsx
const MyView = () => {
  const [state, dispatch] = useReducer(myFormReducer, initialState);
  const controller = useMemo(() => new MyController(dispatch), []);

  return (
    <InputBox
      name="projectName"
      value={state.data.projectName}
      onChange={controller.handleInputChange}
    />
  );
};
```

**Creating a domain controller:**

```tsx
// controller/project/ProjectController.ts
class ProjectController extends BaseController {
  async loadProjects() {
    this.setPageStatus(ViewRenderStatus.LOADING);
    try {
      const res = await ProjectService.getProjects();
      this.handleSetDataChange("projects", res.data);
      this.setPageStatus(ViewRenderStatus.LOADED);
    } catch (error) {
      this.setErrorMessage("Failed to load projects");
      this.setPageStatus(ViewRenderStatus.ERROR);
    }
  }

  async saveProject(data: CreateProjectDto) {
    try {
      await ProjectService.createProject(data);
      // Reload or navigate
    } catch (error) {
      this.setErrorMessage("Failed to save project");
    }
  }
}
```

---

## Error Handling & Interceptors

### Auth Service Interceptors (src/service/Auth.service.ts)

```tsx
// Request interceptor: cancel duplicate requests
axiosInstance.interceptors.request.use((config) => {
  const requestKey = `${config.method}_${config.url}`;
  if (pendingRequests.has(requestKey)) {
    pendingRequests.get(requestKey).cancel();
  }
  const source = axios.CancelToken.source();
  config.cancelToken = source.token;
  pendingRequests.set(requestKey, source);
  return config;
});

// Response interceptor: auto-refresh on 401
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const newToken = await refreshToken();
      // Retry original request with new token
    }
    return Promise.reject(error);
  }
);
```

### Standard Error Pattern

```tsx
// util/CommonUtil.ts
export const parseStandardAPIErrorMessage = (error: any): string => {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message ?? error.message;
  }
  return "An unexpected error occurred";
};

// Usage in controllers
try {
  await service.doSomething();
} catch (error) {
  const message = parseStandardAPIErrorMessage(error);
  toastRef.current?.show({ severity: "error", summary: message });
}
```

### Sentry Integration

```tsx
// Error tracking via Sentry (src/util/Sentry.util.ts)
Sentry.captureException(error);
Sentry.setUser({ id: user.uid, email: user.email });
```

---

## SSE Streaming

Server-Sent Events for real-time data (src/service/SSE.service.ts):

```tsx
import { SSE, SSEHeaders, SSEOptions } from "sse.js";

class SSEService {
  createSSESource(url: string, method: string, payload: any, headers: SSEHeaders) {
    const options: SSEOptions = {
      headers,
      method,
      payload: JSON.stringify(payload),
    };
    return new SSE(url, options);
  }
}
export default new SSEService();
```

**Usage with hooks:**

```tsx
// Hook pattern for SSE consumption
const useSessionSSE = (sessionUid: string) => {
  useEffect(() => {
    const source = SSEService.createSSESource(
      `${apiUrl}/v1/session/${sessionUid}/stream`,
      "POST",
      payload,
      HelperService.getHeadersWithAuth()
    );
    source.addEventListener("message", handleMessage);
    source.addEventListener("error", handleError);
    return () => source.close();
  }, [sessionUid]);
};
```

---

## ConfigCat Feature Flags

Feature flags gate routes, UI elements, and behavior.

### In React components (src/hook/useConfigCat.ts):

```tsx
const { getFeatureFlagSync, isReady } = useConfigCat();
const isEnabled = getFeatureFlagSync(ConfigCatFeatureFlag.SOME_FLAG, false);

if (isEnabled) {
  // Render feature
}
```

### In services/controllers (non-React context):

```tsx
// service/HelperService.ts
const isEnabled = HelperService.getConfigCatFlag(ConfigCatFeatureFlag.SOME_FLAG);
```

### Common feature flag patterns:

```tsx
// Route gating (src/routes.ts)
const createRoutes = (flags: Record<string, boolean>) => {
  const routes = [...defaultRoutes];
  if (flags[ConfigCatFeatureFlag.COT_STREAM]) {
    routes.push({ path: "/cot-stream", component: CotStreamPage });
  }
  return routes;
};

// API URL override
if (HelperService.getConfigCatFlag(ConfigCatFeatureFlag.CHANGE_API_URL)) {
  // Allow runtime API URL switching
}
```

---

## Backend Cache Awareness

When backends use caching (Redis, in-memory, etc.), coordinate frontend data freshness:

```tsx
// If backend caches /dashboard/summary for 60s,
// avoid refetching more frequently than the cache TTL
const CACHE_TTL_MS = 60 * 1000;

// In polling hooks, respect backend cache TTL
const usePollingWithCache = (fetchFn: () => Promise<any>, intervalMs: number) => {
  useEffect(() => {
    const interval = setInterval(fetchFn, Math.max(intervalMs, CACHE_TTL_MS));
    return () => clearInterval(interval);
  }, []);
};

// After mutations, force fresh data:
await ProjectService.createProject(data);
// Re-fetch immediately to bypass any backend cache
await controller.loadProjects();
```
