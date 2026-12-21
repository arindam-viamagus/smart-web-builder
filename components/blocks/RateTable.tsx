import type { RateTableBlock } from "@/lib/blocks/schemas";
import { Container, SectionHeading } from "./Container";

export function RateTable({ heading, columns, rows, note }: Omit<RateTableBlock, "type">) {
  return (
    <Container className="py-12">
      {heading && <SectionHeading>{heading}</SectionHeading>}
      <div className="mt-6 overflow-x-auto rounded-card border border-line bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="bg-brand-soft text-brand-strong">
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
                    <th key={j} scope="row" className="px-4 py-3 font-medium text-ink">
                      {cell}
                    </th>
                  ) : (
                    <td key={j} className="px-4 py-3 text-ink">
                      {cell}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted">{note}</p>
    </Container>
  );
}
