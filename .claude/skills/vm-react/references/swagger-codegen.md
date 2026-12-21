# Swagger / OpenAPI Code Generation

When the user provides a Swagger JSON (OpenAPI 2.x / 3.x) or a URL to one, generate all the
necessary artefacts following the Viamagus project conventions. Do **not** use third-party
codegen tools — produce the TypeScript files directly.

---

## Table of Contents

1. [Reading the Swagger JSON](#reading-the-swagger-json)
2. [What to Generate](#what-to-generate)
3. [Step 1 — API Models (`model/api/`)](#step-1--api-models-modelapi)
4. [Step 2 — Frontend Domain Models (`model/`)](#step-2--frontend-domain-models-model)
5. [Step 3 — Service Class (`service/`)](#step-3--service-class-service)
6. [Step 4 — Converters (inside service)](#step-4--converters-inside-service)
7. [Step 5 — Controller (`controller/`)](#step-5--controller-controller)
8. [Step 6 — Redux Slice (`slice/`)](#step-6--redux-slice-slice-optional)
9. [Step 7 — Interface (`interface/`)](#step-7--interface-interface-optional)
10. [Naming Conventions Quick-Reference](#naming-conventions-quick-reference)
11. [Full Worked Example](#full-worked-example)

---

## Reading the Swagger JSON

Parse the spec to extract three things:

| Section                              | What you need                                                               |
| ------------------------------------ | --------------------------------------------------------------------------- |
| `paths`                              | HTTP method, URL, operationId, request body schema ref, response schema ref |
| `components.schemas` / `definitions` | Shape of every request and response object                                  |
| `tags`                               | Domain grouping (used as the service/controller name prefix)                |

```
POST /v1/alert          → AlertService.create(payload: AddAlertRequest): Promise<AlertSpec>
GET  /v1/alert/{uuid}   → AlertService.getById(uuid: string): Promise<AlertSpec>
GET  /v1/alert          → AlertService.getList(...): Promise<ListAlertResponse>
PUT  /v1/alert/{uuid}   → AlertService.update(uuid, payload: UpdateAlertRequest)
DELETE /v1/alert/{uuid} → AlertService.delete(uuid: string)
```

---

## What to Generate

For each domain tag in the Swagger:

```
src/
├── model/
│   ├── <Domain>.model.ts           ← camelCase frontend model class
│   └── api/
│       ├── <Domain>Spec.model.ts   ← snake_case API response shape
│       ├── Add<Domain>Request.model.ts
│       ├── Update<Domain>Request.model.ts
│       └── List<Domain>Response.model.ts
├── service/
│   └── <domain>/
│       └── <Domain>.service.ts     ← extends BaseApiService + converters
├── controller/
│   └── <Domain>.controller.ts      ← extends BaseController
└── slice/                          ← only when global state is needed
    ├── <Domain>Slice.ts
    └── reducer/
        └── <Domain>Reducer.ts
```

---

## Step 1 — API Models (`model/api/`)

API models mirror the **exact** backend JSON shape (snake_case). Create one class per
Swagger schema object — **always a `class`, never an `interface`**, even if the repo
already has interface-based types for the same domain. The model layer is class-based
without exception (see SKILL.md → TypeScript Rules).

```ts
// model/api/AlertSpec.model.ts
export default class AlertSpec {
  uuid: string | null;
  name: string | null;
  severity: string | null;
  project_uuid: string | null;
  created_at: string | null;
  is_active: boolean;

  constructor(
    uuid: string | null = null,
    name: string | null = null,
    severity: string | null = null,
    project_uuid: string | null = null,
    created_at: string | null = null,
    is_active = false
  ) {
    this.uuid = uuid;
    this.name = name;
    this.severity = severity;
    this.project_uuid = project_uuid;
    this.created_at = created_at;
    this.is_active = is_active;
  }
}
```

**Rules:**

- Property names match the JSON key exactly (snake_case)
- All nullable fields are typed `T | null` with `null` default
- Boolean fields default to `false`, not `null`
- Enum fields: use the matching constant from `util/CommonConstant` if it exists, otherwise `string | null`
- Nested objects: import and use the nested Spec model class
- Array fields: typed `ChildSpec[]` with default `[]`

### Request model pattern

```ts
// model/api/AddAlertRequest.model.ts
import AlertSpec from "./AlertSpec.model";

export default class AddAlertRequest {
  alert: AlertSpec | null;

  constructor(alert: AlertSpec | null = null) {
    this.alert = alert;
  }
}
```

### List response pattern

```ts
// model/api/ListAlertResponse.model.ts
import AlertSpec from "./AlertSpec.model";

export default class ListAlertResponse {
  specs: AlertSpec[];
  total: number;

  constructor(specs: AlertSpec[] = [], total = 0) {
    this.specs = specs;
    this.total = total;
  }
}
```

---

## Step 2 — Frontend Domain Models (`model/`)

Frontend models use **camelCase** and represent the UI's view of the data. They decouple the
UI from the API shape.

```ts
// model/Alert.model.ts
import { AlertSeverity } from "util/CommonConstant"; // use enums if available

export default class AlertModel {
  uuid: string | null;
  name: string | null;
  severity: AlertSeverity | null;
  projectUuid: string | null;
  createdAt: string | null;
  isActive: boolean;

  constructor({
    uuid = null,
    name = null,
    severity = null,
    projectUuid = null,
    createdAt = null,
    isActive = false,
  }: Partial<AlertModel> = {}) {
    this.uuid = uuid;
    this.name = name;
    this.severity = severity;
    this.projectUuid = projectUuid;
    this.createdAt = createdAt;
    this.isActive = isActive;
  }
}
```

**Rules:**

- snake_case API fields → camelCase model fields
- Constructor accepts a destructured partial object with defaults (same pattern as `UserModel`)
- Add UI-only computed fields here (e.g., `get displayName()`)
- Never import API Spec models into frontend models — that coupling belongs in the service converter
- **One class per file** — every frontend model lives in its own `model/<Name>.model.ts` with a default export. Never bundle multiple classes in one file, even if they are sub-models of a parent (e.g., `HistoryPointModel`, `IncidentBreakdownModel` each get their own file so they can be imported by other models independently). The parent model then imports them by path.

```ts
// CORRECT — each sub-model in its own file
// model/HistoryPoint.model.ts
export default class HistoryPointModel { ... }

// model/IncidentBreakdown.model.ts
import HistoryPointModel from "model/HistoryPoint.model";
export default class IncidentBreakdownModel { ... }

// model/IncidentMetrics.model.ts  ← parent imports, does not re-declare
import HistoryPointModel from "model/HistoryPoint.model";
import IncidentBreakdownModel from "model/IncidentBreakdown.model";
export default class IncidentMetricsModel { ... }

// WRONG — multiple classes bundled in one file
// model/IncidentMetrics.model.ts
export class HistoryPointModel { ... }       // ❌
export class IncidentBreakdownModel { ... }  // ❌
export default class IncidentMetricsModel { ... }
```

---

## Step 3 — Service Class (`service/`)

One service per domain. Extends `BaseApiService`. Exports a singleton.

```ts
// service/alert/Alert.service.ts
import BaseApiService from "service/BaseApi.service";
import AlertModel from "model/Alert.model";
import AlertSpec from "model/api/AlertSpec.model";
import AddAlertRequest from "model/api/AddAlertRequest.model";
import UpdateAlertRequest from "model/api/UpdateAlertRequest.model";
import ListAlertResponse from "model/api/ListAlertResponse.model";

const DEFAULT_PATH = "/v1/alert";

class AlertService extends BaseApiService {
  private readonly defaultPath = DEFAULT_PATH;

  getList(start = 0, limit = this.defaultLimit, search = "") {
    const url = `${this.defaultPath}${search}`;
    return this.makeGetRequestWithAuth(url);
  }

  getById(uuid: string) {
    return this.makeGetRequestWithAuth(`${this.defaultPath}/${uuid}`);
  }

  create(payload: AddAlertRequest) {
    return this.makePostRequestWithAuth(this.defaultPath, payload);
  }

  update(uuid: string, payload: UpdateAlertRequest) {
    return this.makePutRequestWithAuth(`${this.defaultPath}/${uuid}`, payload);
  }

  delete(uuid: string) {
    return this.makeDeleteRequestWithAuth(`${this.defaultPath}/${uuid}`);
  }

  // ---------- Converters ----------

  convertAPIResToModel = (apiResponse: AlertSpec): AlertModel => {
    const alert = new AlertModel();
    if (apiResponse.uuid) alert.uuid = apiResponse.uuid;
    if (apiResponse.name) alert.name = apiResponse.name;
    if (apiResponse.severity) alert.severity = apiResponse.severity as any;
    if (apiResponse.project_uuid) alert.projectUuid = apiResponse.project_uuid;
    if (apiResponse.created_at) alert.createdAt = apiResponse.created_at;
    alert.isActive = apiResponse.is_active ?? false;
    return alert;
  };

  convertModelToAPIReq = (alert: AlertModel): AddAlertRequest => {
    const req = new AddAlertRequest();
    const spec = new AlertSpec();
    if (alert.uuid) spec.uuid = alert.uuid;
    if (alert.name) spec.name = alert.name;
    if (alert.severity) spec.severity = alert.severity;
    if (alert.projectUuid) spec.project_uuid = alert.projectUuid;
    req.alert = spec;
    return req;
  };
}

export default new AlertService();
```

**Rules:**

- Method names match the HTTP semantics: `getList`, `getById`, `create`, `update`, `delete`, `patch`
- For endpoints with query params, accept them as named arguments with sensible defaults
- For file uploads use `makePostRequestWithAuthForMultiPartFormData`
- Converters are arrow functions (not methods) so `this` is always bound
- `convertAPIResToModel`: use `if (apiResponse.field)` guard before assignment to skip nulls
- `convertModelToAPIReq`: build the Spec then wrap in Request wrapper class

---

## Step 4 — Converters (inside service)

Converter naming:

| Direction                       | Method name                                                        |
| ------------------------------- | ------------------------------------------------------------------ |
| API response → frontend model   | `convertAPIResToModel`                                             |
| Frontend model → API request    | `convertModelToAPIReq`                                             |
| API list → frontend model array | `convertAPIListToModelList` (call `convertAPIResToModel` per item) |

```ts
convertAPIListToModelList = (specs: AlertSpec[]): AlertModel[] => {
  return specs.map((spec) => this.convertAPIResToModel(spec));
};
```

### Nested / complex conversions

```ts
convertAPIResToModel = (apiResponse: AlertSpec): AlertModel => {
  const alert = new AlertModel();
  // Scalar fields
  if (apiResponse.uuid) alert.uuid = apiResponse.uuid;

  // Nested object
  if (apiResponse.config) {
    alert.config = AlertConfigService.convertAPIResToModel(apiResponse.config);
  }

  // Array of nested objects
  if (apiResponse.tags?.length) {
    alert.tags = apiResponse.tags.map((t) => TagService.convertAPIResToModel(t));
  }

  // Enum mapping
  if (apiResponse.severity) {
    alert.severity = SEVERITY_API_TO_MODEL_MAP[apiResponse.severity] ?? null;
  }

  return alert;
};
```

---

## Step 5 — Controller (`controller/`)

Controllers hold business logic: loading, saving, and dispatching state changes.
They extend `BaseController` and receive `dispatch` from `useReducer`.

```ts
// controller/Alert.controller.ts
import { AxiosResponse } from "axios";
import { ActionType, ViewRenderStatus } from "util/CommonConstant";
import { parseStandardAPIErrorMessage } from "util/CommonUtil";
import AlertService from "service/alert/Alert.service";
import DemoAlertService from "service/demo/DemoAlert.service"; // if demo mode needed
import AlertModel from "model/Alert.model";
import ListAlertResponse from "model/api/ListAlertResponse.model";
import AlertSpec from "model/api/AlertSpec.model";
import BaseController from "controller/BaseController";
import i18n from "i18n";

class AlertController extends BaseController {
  private state: any;

  constructor(state: any, dispatch: any) {
    super(dispatch);
    this.state = state;
  }

  // --- Load ---

  getAlerts = async (showLoader = true): Promise<ListAlertResponse> => {
    try {
      if (showLoader) this.setPageStatus(ViewRenderStatus.LOADING);
      const service = this.isDemoMode ? DemoAlertService : AlertService;
      const res: AxiosResponse<ListAlertResponse> = await service.getList();
      if (res.status !== 200) {
        this.setPageStatus(ViewRenderStatus.ERROR);
        this.setErrorMessage(res.data?.response?.error_message ?? i18n.t("error.action.generic"));
        return Promise.reject(i18n.t("error.action.generic"));
      }
      if (showLoader) this.setPageStatus(ViewRenderStatus.SUCCESS);
      return res.data;
    } catch (err) {
      const message = parseStandardAPIErrorMessage(err) ?? i18n.t("error.action.generic");
      this.setPageStatus(ViewRenderStatus.ERROR);
      this.setErrorMessage(message);
      return Promise.reject(err);
    }
  };

  getAndSetAlerts = async (): Promise<AlertModel[]> => {
    const list = await this.getAlerts();
    const models = AlertService.convertAPIListToModelList(list.specs ?? []);
    this.setAlerts(models);
    return models;
  };

  // --- Mutate ---

  saveAlert = async (alert: AlertModel): Promise<void> => {
    try {
      const payload = AlertService.convertModelToAPIReq(alert);
      if (alert.uuid) {
        await AlertService.update(alert.uuid, payload as any);
      } else {
        await AlertService.create(payload);
      }
    } catch (err) {
      const message = parseStandardAPIErrorMessage(err) ?? i18n.t("error.action.generic");
      this.setErrorMessage(message);
      return Promise.reject(err);
    }
  };

  deleteAlert = async (uuid: string): Promise<void> => {
    try {
      await AlertService.delete(uuid);
    } catch (err) {
      const message = parseStandardAPIErrorMessage(err) ?? i18n.t("error.action.generic");
      this.setErrorMessage(message);
      return Promise.reject(err);
    }
  };

  // --- Local state helpers ---

  setAlerts = (alerts: AlertModel[]) => {
    this.dispatch({
      type: ActionType.SET_DATA,
      payload: { ...this.state?.data, alerts },
    });
  };

  convertToAlertModel = (spec: AlertSpec): AlertModel => {
    return AlertService.convertAPIResToModel(spec);
  };
}

export default AlertController;
```

**Usage in a view:**

```tsx
const AlertView = () => {
  const [state, dispatch] = useReducer(alertReducer, initialState);
  const controller = useMemo(() => new AlertController(state, dispatch), []);

  useEffect(() => {
    controller.getAndSetAlerts();
  }, []);

  return (
    <div>
      {state.data.alerts?.map((a) => (
        <AlertCard key={a.uuid} alert={a} />
      ))}
    </div>
  );
};
```

---

## Step 6 — Redux Slice (`slice/`) _(optional)_

Generate a slice only when the data is **global** (needed across multiple unrelated views). For
view-local state use `useReducer` in the controller.

```ts
// slice/AlertSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import AlertModel from "model/Alert.model";
import { setAlertListReducer, setSelectedAlertReducer } from "slice/reducer/AlertReducer";

export interface AlertState {
  selectedAlert: AlertModel | null;
  alertList: AlertModel[];
  isAlertLoading: boolean;
}

const initialState: AlertState = {
  selectedAlert: null,
  alertList: [],
  isAlertLoading: false,
};

const alertSlice = createSlice({
  name: "alert",
  initialState,
  reducers: {
    setSelectedAlert: setSelectedAlertReducer,
    setAlertList: setAlertListReducer,
    setIsAlertLoading: (state, action: PayloadAction<boolean>) => {
      state.isAlertLoading = action.payload;
    },
  },
});

export const { setSelectedAlert, setAlertList, setIsAlertLoading } = alertSlice.actions;
export default alertSlice.reducer;
```

```ts
// slice/reducer/AlertReducer.ts
import type { PayloadAction } from "@reduxjs/toolkit";
import AlertModel from "model/Alert.model";
import { AlertState } from "slice/AlertSlice";

export const setSelectedAlertReducer = (
  state: AlertState,
  action: PayloadAction<AlertModel | null>
) => {
  state.selectedAlert = action.payload;
};

export const setAlertListReducer = (state: AlertState, action: PayloadAction<AlertModel[]>) => {
  state.alertList = action.payload;
};
```

Add the new reducer to `src/slice/reducer/RootReducer.ts` (non-persisted) or
`src/slice/reducer/PersistedReducer.ts` (persisted across sessions).

---

## Step 7 — Interface (`interface/`) _(optional)_

Generate a shared interface file only for shapes used across multiple unrelated files and not
covered by the model/api classes:

```ts
// interface/alert.ts
export interface IAlertFilter {
  projectUuid: string;
  severity?: string;
  from?: string;
  to?: string;
}

export interface IAlertStats {
  total: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
}
```

---

## Naming Conventions Quick-Reference

| Artefact              | File name                                  | Class / export name                         |
| --------------------- | ------------------------------------------ | ------------------------------------------- |
| API response shape    | `model/api/<Domain>Spec.model.ts`          | `<Domain>Spec`                              |
| API create request    | `model/api/Add<Domain>Request.model.ts`    | `Add<Domain>Request`                        |
| API update request    | `model/api/Update<Domain>Request.model.ts` | `Update<Domain>Request`                     |
| API list response     | `model/api/List<Domain>Response.model.ts`  | `List<Domain>Response`                      |
| Frontend model        | `model/<Domain>.model.ts`                  | `<Domain>Model` (class)                     |
| Service               | `service/<domain>/<Domain>.service.ts`     | `<Domain>Service` → `new <Domain>Service()` |
| Controller            | `controller/<Domain>.controller.ts`        | `<Domain>Controller`                        |
| Redux slice           | `slice/<Domain>Slice.ts`                   | `<domain>Slice`                             |
| Slice reducer helpers | `slice/reducer/<Domain>Reducer.ts`         | named exports                               |
| Interface             | `interface/<domain>.ts`                    | named `I<Shape>` exports                    |

---

## Full Worked Example

Given the Swagger snippet:

```json
{
  "paths": {
    "/v1/notification": {
      "get": {
        "tags": ["notification"],
        "operationId": "listNotifications",
        "responses": { "200": { "schema": { "$ref": "#/definitions/ListNotificationResponse" } } }
      },
      "post": {
        "tags": ["notification"],
        "operationId": "createNotification",
        "parameters": [
          { "in": "body", "schema": { "$ref": "#/definitions/AddNotificationRequest" } }
        ]
      }
    },
    "/v1/notification/{uuid}": {
      "put": { "tags": ["notification"], "operationId": "updateNotification" },
      "delete": { "tags": ["notification"], "operationId": "deleteNotification" }
    }
  },
  "definitions": {
    "NotificationSpec": {
      "properties": {
        "uuid": { "type": "string" },
        "title": { "type": "string" },
        "message": { "type": "string" },
        "notification_type": { "type": "string", "enum": ["email", "slack", "webhook"] },
        "project_uuid": { "type": "string" },
        "is_read": { "type": "boolean" },
        "created_at": { "type": "string", "format": "date-time" }
      }
    },
    "AddNotificationRequest": {
      "properties": { "notification": { "$ref": "#/definitions/NotificationSpec" } }
    },
    "ListNotificationResponse": {
      "properties": {
        "specs": { "type": "array", "items": { "$ref": "#/definitions/NotificationSpec" } },
        "total": { "type": "integer" }
      }
    }
  }
}
```

**Generate these 6 files:**

1. `model/api/NotificationSpec.model.ts` — snake_case class matching the spec
2. `model/api/AddNotificationRequest.model.ts` — wraps `NotificationSpec`
3. `model/api/ListNotificationResponse.model.ts` — `specs: NotificationSpec[]` + `total`
4. `model/Notification.model.ts` — camelCase frontend class
5. `service/notification/Notification.service.ts` — `getList`, `create`, `update`, `delete` + both converters
6. `controller/Notification.controller.ts` — `getAndSetNotifications`, `saveNotification`, `deleteNotification`

Only generate `slice/NotificationSlice.ts` + `slice/reducer/NotificationReducer.ts` if
the user explicitly says the data is globally shared.

---

## Checklist Before Finishing

- [ ] All API model properties use exact snake_case keys from the Swagger schema
- [ ] All frontend model properties are camelCase equivalents
- [ ] Service singleton exported: `export default new XxxService()`
- [ ] `convertAPIResToModel` guards each field with `if (apiResponse.field)`
- [ ] `convertModelToAPIReq` builds Spec first, then wraps in Request
- [ ] Controller constructor calls `super(dispatch)` and stores state reference
- [ ] Controller methods call `this.setPageStatus(ViewRenderStatus.LOADING/SUCCESS/ERROR)`
- [ ] Error handling uses `parseStandardAPIErrorMessage` from `util/CommonUtil`
- [ ] Demo mode branch uses `this.isDemoMode` and corresponding demo service
- [ ] Path aliases used in all imports — no deep relative `../../../` imports
