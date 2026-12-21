---
name: mvc-page
description: The required model / reducer / controller / view structure for every page in this app (vm-synthia-react-admin's MVC convention), with a complete compiled reference example. Load before creating a new page or adding state, API calls or business logic to an existing one.
---

# MVC pages

Every page with state is split into four layers, matching `vm-synthia-react-admin`. One feature = one file in each folder, all named after the feature:

| Layer | File | Owns | Never does |
|---|---|---|---|
| Model | `src/model/<Feature>Model.ts` | Data interfaces; `<Feature>Model extends BaseModel`; `default<Feature>Model()` built on `defaultBaseModel()` | Logic, React imports |
| Reducer | `src/reducer/<Feature>Reducer.ts` | `<Feature>State extends FormState<<Feature>Model>` (+ page-local UI state such as dialogs), `<Feature>ActionTypes` enum, `<Feature>Action` union **including `BaseAction`**, `INITIAL_<FEATURE>_STATE` via `createInitialFormState()`, a pure reducer that handles `ActionType.SET_DATA` and its own actions, then falls through to `baseReducer` in `default:` | API calls, validation, side effects |
| Controller | `src/controller/<Feature>Controller.ts` | `extends BaseController<<Feature>Action>`; `init()` for the first load; every event handler; validation; calls to `src/service/*`; derived data (filtering, sorting, counts) | JSX, React hooks |
| View | `src/view/Page<Feature>/Page<Feature>.tsx` | `useReducer` + one controller; renders `state`; forwards every event to a controller method; LOADING / ERROR / SUCCESS from `state.screenRenderStatus` | `fetch`/service calls, validation, `useState` for model or business data, filtering inline in JSX |

API calls live in `src/service/<Feature>Service.ts`, extending `service/BaseApiService.ts` and exported as a singleton. Only the controller calls them.

Shared base (already in the scaffold, don't re-create it): `model/BaseModel.ts`, `reducer/BaseReducer.ts`, `controller/BaseController.ts`, the `FormState`/action types in `interface/common.ts`, and the `ActionType`/`ScreenRenderStatus`/`OperationType` enums in `util/CommonConstant.ts`.

## Rules that are easy to get wrong

- **View wiring is always exactly this**, with no variations: `const [state, dispatch] = useReducer(featureReducer, INITIAL_FEATURE_STATE);`, then `const controller = useMemo(() => new FeatureController(state, dispatch), [state]);`, then `init()` run once through an `initializedRef` guard (see the example). Don't use `useEffect(..., [])` with an eslint-disable comment, and don't `new` the controller outside `useMemo`.
- **The controller's `this.state` is the snapshot of one render.** Read it synchronously only. In an `async` method, destructure what you need from `this.state` **before** the first `await`, because after it the snapshot may be stale.
- **Action type strings are prefixed with the feature** (`"TICKETS/ADD_TICKET"`) so two features' actions can't collide.
- **Reducer cases return new objects and don't declare variables in a bare `case`.** If you need a local, wrap the case in `{ }` (ESLint `no-case-declarations`).
- **Purely presentational, component-local state can stay in `useState`** inside a component, for example a menu's anchor position, hover state, or a ref. Anything that is data, comes from or goes to an API, is validated, or that another part of the page reads goes through the reducer.
- **Child components get `state` slices and `controller` methods as props.** They don't create their own controller for the same feature.
- **A static page with no state at all** (like the scaffold's placeholder `PageHome`) needs no model, reducer or controller.

## Reference example (compiles and lints clean against the scaffold)

### `src/model/TicketsModel.ts`

```ts
import { BaseModel, defaultBaseModel } from "model/BaseModel";

export type TicketStatus = "open" | "closed";

export interface Ticket {
  uid: string;
  title: string;
  status: TicketStatus;
}

export interface ITicketFormData {
  title: string;
}

export interface TicketsModel extends BaseModel {
  tickets: Ticket[];
  searchQuery: string;
}

export function defaultTicketsModel(): TicketsModel {
  return { ...defaultBaseModel(), tickets: [], searchQuery: "" };
}
```

### `src/service/TicketsService.ts`

```ts
import type { ITicketFormData, Ticket } from "model/TicketsModel";
import BaseApiService from "service/BaseApiService";

class TicketsService extends BaseApiService {
  list = (): Promise<Ticket[]> =>
    this.makeGetRequestWithAuth("/tickets").then((res) => res.data?.results ?? []);

  create = (form: ITicketFormData): Promise<Ticket> =>
    this.makePostRequestWithAuth("/tickets", form).then((res) => res.data);
}

export default new TicketsService();
```

### `src/reducer/TicketsReducer.ts`

```ts
import { FormState, SetDataAction } from "interface/common";
import { ITicketFormData, Ticket, TicketsModel, defaultTicketsModel } from "model/TicketsModel";
import baseReducer, { BaseAction, createInitialFormState } from "reducer/BaseReducer";
import { ActionType } from "util/CommonConstant";

export interface ICreateTicketDialogState {
  isVisible: boolean;
  isSaving: boolean;
  form: ITicketFormData;
  errors: Partial<Record<keyof ITicketFormData, string>>;
}

export interface TicketsState extends FormState<TicketsModel> {
  createDialog: ICreateTicketDialogState;
}

export enum TicketsActionTypes {
  ADD_TICKET = "TICKETS/ADD_TICKET",
  SET_CREATE_DIALOG = "TICKETS/SET_CREATE_DIALOG",
  RESET_CREATE_DIALOG = "TICKETS/RESET_CREATE_DIALOG",
}

export type TicketsAction =
  | BaseAction
  | SetDataAction<TicketsModel>
  | { type: TicketsActionTypes.ADD_TICKET; payload: Ticket }
  | { type: TicketsActionTypes.SET_CREATE_DIALOG; payload: Partial<ICreateTicketDialogState> }
  | { type: TicketsActionTypes.RESET_CREATE_DIALOG };

const INITIAL_CREATE_DIALOG: ICreateTicketDialogState = {
  isVisible: false,
  isSaving: false,
  form: { title: "" },
  errors: {},
};

export const INITIAL_TICKETS_STATE: TicketsState = {
  ...createInitialFormState(defaultTicketsModel()),
  createDialog: INITIAL_CREATE_DIALOG,
};

// Pure state transitions only — no API calls, no validation (that's the controller).
function ticketsReducer(state: TicketsState, action: TicketsAction): TicketsState {
  switch (action.type) {
    case ActionType.SET_DATA:
      return { ...state, data: { ...state.data, ...action.payload } };
    case TicketsActionTypes.ADD_TICKET:
      return { ...state, data: { ...state.data, tickets: [action.payload, ...state.data.tickets] } };
    case TicketsActionTypes.SET_CREATE_DIALOG:
      return { ...state, createDialog: { ...state.createDialog, ...action.payload } };
    case TicketsActionTypes.RESET_CREATE_DIALOG:
      return { ...state, createDialog: INITIAL_CREATE_DIALOG };
    default:
      return baseReducer(state, action);
  }
}

export default ticketsReducer;
```

### `src/controller/TicketsController.ts`

```ts
import type { Dispatch } from "react";
import BaseController from "controller/BaseController";
import type { ITicketFormData } from "model/TicketsModel";
import { TicketsAction, TicketsActionTypes, TicketsState } from "reducer/TicketsReducer";
import TicketsService from "service/TicketsService";
import { ActionType, ScreenRenderStatus } from "util/CommonConstant";

class TicketsController extends BaseController<TicketsAction> {
  // Snapshot of the render this controller was created in. Read it only
  // synchronously — after an `await` it may be stale, so take anything you
  // need from it before awaiting.
  private readonly state: TicketsState;

  constructor(state: TicketsState, dispatch: Dispatch<TicketsAction>) {
    super(dispatch);
    this.state = state;
  }

  async init(): Promise<void> {
    this.setScreenRenderStatus(ScreenRenderStatus.LOADING);
    try {
      const tickets = await TicketsService.list();
      this.dispatch({ type: ActionType.SET_DATA, payload: { tickets } });
      this.setScreenRenderStatus(ScreenRenderStatus.SUCCESS);
    } catch {
      this.setError("Couldn't load tickets. Try again.");
    }
  }

  handleSearchChange = (value: string) => this.setField("searchQuery", value);

  // Derived data lives in the controller, not inline in the view's JSX.
  getVisibleTickets() {
    const query = this.state.data.searchQuery.trim().toLowerCase();
    const { tickets } = this.state.data;
    return query ? tickets.filter((t) => t.title.toLowerCase().includes(query)) : tickets;
  }

  openCreateDialog = () =>
    this.dispatch({ type: TicketsActionTypes.SET_CREATE_DIALOG, payload: { isVisible: true } });

  closeCreateDialog = () => this.dispatch({ type: TicketsActionTypes.RESET_CREATE_DIALOG });

  handleCreateFieldChange = (field: keyof ITicketFormData, value: string) => {
    const { createDialog } = this.state;
    this.dispatch({
      type: TicketsActionTypes.SET_CREATE_DIALOG,
      payload: {
        form: { ...createDialog.form, [field]: value },
        errors: { ...createDialog.errors, [field]: undefined },
      },
    });
  };

  async submitCreate(): Promise<void> {
    const { form } = this.state.createDialog; // read before awaiting
    if (!form.title.trim()) {
      this.dispatch({
        type: TicketsActionTypes.SET_CREATE_DIALOG,
        payload: { errors: { title: "Title is required" } },
      });
      return;
    }
    this.dispatch({ type: TicketsActionTypes.SET_CREATE_DIALOG, payload: { isSaving: true } });
    try {
      const ticket = await TicketsService.create(form);
      this.dispatch({ type: TicketsActionTypes.ADD_TICKET, payload: ticket });
      this.closeCreateDialog();
    } catch {
      this.dispatch({
        type: TicketsActionTypes.SET_CREATE_DIALOG,
        payload: { isSaving: false, errors: { title: "Couldn't create the ticket. Try again." } },
      });
    }
  }
}

export default TicketsController;
```

### `src/view/PageTickets/PageTickets.tsx`

```tsx
import { ButtonBox, InputBox, Loader, Text } from "@vm-synthia/sdk-react";
import TicketsController from "controller/TicketsController";
import { ChangeEvent, useEffect, useMemo, useReducer, useRef } from "react";
import ticketsReducer, { INITIAL_TICKETS_STATE } from "reducer/TicketsReducer";
import { ScreenRenderStatus } from "util/CommonConstant";

// VIEW: renders reducer state and forwards events to the controller — no
// fetching, validation or data shaping here.
function PageTickets() {
  const [state, dispatch] = useReducer(ticketsReducer, INITIAL_TICKETS_STATE);
  const controller = useMemo(() => new TicketsController(state, dispatch), [state]);

  // Run init() once per mount (the ref also guards StrictMode's double effect).
  const initializedRef = useRef(false);
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    void controller.init();
  }, [controller]);

  if (state.screenRenderStatus === ScreenRenderStatus.LOADING) {
    return <Loader loading />;
  }
  if (state.screenRenderStatus === ScreenRenderStatus.ERROR) {
    return <Text label={state.errorMessage} className="p-6 text-text-secondary" />;
  }

  const tickets = controller.getVisibleTickets();

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto p-6">
      <div className="flex items-center gap-3">
        <InputBox
          placeholder="Search tickets"
          value={state.data.searchQuery}
          onChange={(e: ChangeEvent<HTMLInputElement>) => controller.handleSearchChange(e.target.value)}
        />
        <ButtonBox label="New ticket" onClick={controller.openCreateDialog} />
      </div>
      {tickets.map((ticket) => (
        <Text key={ticket.uid} label={ticket.title} className="body-medium text-text-primary" />
      ))}
    </div>
  );
}

export default PageTickets;
```

The create dialog's markup is left out of the view to keep the example short. It would render from `state.createDialog` and call `controller.handleCreateFieldChange`, `controller.submitCreate` and `controller.closeCreateDialog`, with no logic of its own.

Plus `src/view/PageTickets/package.json` containing `{ "main": "PageTickets.tsx" }`, and the route registered in `src/routes.ts`.
