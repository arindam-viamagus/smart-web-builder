# vm-react-architectural-review

Architectural review skill for **this** repo (NBUI / Viamagus React boilerplate), adapted from the generic `react-architectural-review` skill (which targeted a different project's structure — `src/api/api.js` facade, `src/components/`, lucide-react, ad-hoc fetch hooks).

## What changed vs. the generic skill

| Topic            | Generic skill                           | This skill (project-accurate)                                         |
| ---------------- | --------------------------------------- | --------------------------------------------------------------------- |
| Data layer       | `src/api/api.js` facade + fetch-in-hook | MVC: View → **Controller** → **Service** (`BaseApiService`) → backend |
| Models           | TS interfaces                           | Class-based, `extend BaseModel` + `model/api/` Specs + converters     |
| UI source        | any components + lucide-react           | `src/component/` only (freeze), `component/Icon`                      |
| UI libs in views | n/a                                     | **PrimeReact must NOT be imported in `src/view/`**                    |
| Styling          | Tailwind, semantic tokens               | Tailwind **v4** + semantic tokens from `theme.css`                    |
| State            | Context / Redux for prefs               | `useReducer` in controller / `useState`; Redux only for global        |
| Router           | React Router v7 (generic)               | React Router **v7** + `LinkButton` / `useNavigate`                    |
| React            | 18.3.1                                  | **19**                                                                |

## Files

- `SKILL.md` — the review checklist and output format (the entry point).
- `examples/good-component.tsx` / `examples/bad-component.tsx` — contrasting examples.

## Authoritative order

`CLAUDE.md` → portal `CLAUDE.md` → `viamagus-react` skill → this skill.
