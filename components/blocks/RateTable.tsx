import type { RateTableBlock } from "@/lib/blocks/schemas";
import { Section, SectionHeading } from "./Container";

export function RateTable({ heading, columns, rows, note }: Omit<RateTableBlock, "type">) {
  return (
    <Section>
      {heading && <SectionHeading>{heading}</SectionHeading>}
      <div className={`overflow-x-auto rounded-card border border-line bg-surface ${heading ? "mt-8" : ""}`}>
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-brand-soft text-fg-heading">
            <tr>
              {columns.map((c) => (
                <th key={c} scope="col" className="px-4 py-3 font-semibold">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-t border-line">
                {row.map((cell, j) =>
                  j === 0 ? (
                    <th key={j} scope="row" className="px-4 py-3 font-medium text-fg">
                      {cell}
                    </th>
                  ) : (
                    <td key={j} className="px-4 py-3 text-fg">
                      {cell}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-fg-subtle">{note}</p>
    </Section>
  );
}
