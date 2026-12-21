// ✅ CONVENTION-COMPLIANT EXAMPLE — follows this project's MVC + component rules.
// See SKILL.md Section 0. Illustrative paths; adjust to real modules.

import { useEffect, useMemo, useReducer } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import AlertBox from "../../component/AlertBox/AlertBox";
import ButtonBox from "../../component/ButtonBox/ButtonBox";
import DataTable from "../../component/DataTable/DataTable";
import Loader from "../../component/Loader/Loader";

// Controller orchestrates the Service call and drives reducer state.
import { ProjectListingController } from "../../controller/ProjectListingController";
import { initialState, projectListingReducer } from "../../reducer/projectListingReducer";

// ProjectListingItemModel extends BaseModel; the controller maps API → model via a converter.

export default function PageProjects() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [state, dispatch] = useReducer(projectListingReducer, initialState);

  // View instantiates the controller once.
  const controller = useMemo(() => new ProjectListingController(dispatch), []);

  useEffect(() => {
    const controllerAbort = controller.loadProjects(); // controller → service → backend
    return () => controllerAbort?.(); // cleanup in-flight request
  }, [controller]);

  if (state.loading) return <Loader />;
  if (state.error) return <AlertBox state="Negative" description={state.error} />;

  return (
    <main className="bg-surface-primary text-text-primary px-4 py-3">
      <h1 className="text-text-primary">{t("projects.title")}</h1>
      <DataTable
        value={state.projects} // typed ProjectListingItemModel[]
        dataKey="id" // stable unique key, not index
      />
      <ButtonBox
        label={t("projects.create")}
        variant="primary"
        size="large"
        onClick={() => navigate("/projects/new")}
      />
    </main>
  );
}
