// ❌ ANTI-PATTERN EXAMPLE — violates this project's conventions.
// See SKILL.md Section 0. Do NOT use this as a template.

import { Button } from "primereact/button"; // ❌ 0.3 PrimeReact imported in a view
import { DataTable } from "primereact/datatable"; // ❌ 0.3 same
import { useEffect, useState } from "react";

// ❌ 0.2 Model declared as an interface instead of a class extending BaseModel
interface Project {
  id: string;
  name: string;
}

export default function PageProjects() {
  const [projects, setProjects] = useState<any[]>([]); // ❌ 0.6 `any`

  // ❌ 0.1 Direct fetch in a view — must go View → Controller → Service
  useEffect(() => {
    fetch("/api/projects")
      .then((r) => r.json())
      .then(setProjects);
  }, []); // ❌ no AbortController cleanup

  return (
    <div style={{ padding: "12px 16px" }} className="bg-[#1b1a18]">
      {/* ❌ 0.4 static inline style + hardcoded hex instead of semantic tokens */}
      <h1 className="text-[#f5f3ef]">Projects</h1> {/* ❌ hardcoded copy + hex */}
      <DataTable value={projects}>
        {projects.map((p, i) => (
          <div key={i}>{p.name}</div> // ❌ 4. index as key
        ))}
      </DataTable>
      <Button
        label="Create"
        className="!bg-[#2563eb] !px-10" // ❌ 0.3 overriding a UI component
        onClick={() => (window.location.href = "/projects/new")} // ❌ 0.8 window.location
      />
    </div>
  );
}
