import type { ReactNode } from "react";
import { AlertTriangle, ArrowUpRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { APP, DECISIONS } from "@/config/app.config";
import { RESULTS, DATA_PROBLEMS } from "@/data/results";
import { cn } from "@/lib/utils";
export function PageHeader({
  title,
  lead,
  eyebrow = "THE DEMO",
}: {
  title: string;
  lead: string;
  eyebrow?: string;
}) {
  return (
    <header className="page-header">
      <p className="eyebrow">
        <span className="small-ring" />
        {eyebrow}
      </p>
      <h1>{title}</h1>
      <p className="page-lead">{lead}</p>
    </header>
  );
}
export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={cn("demo-card", className)}>{children}</div>;
}
export function Section({
  title,
  lead,
  eyebrow,
  children,
  className = "",
}: {
  title: string;
  lead?: string;
  eyebrow?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("page-section", className)}>
      <div className="section-heading">
        {eyebrow && <p className="section-eyebrow">{eyebrow}</p>}
        <h2>{title}</h2>
        {lead && <p>{lead}</p>}
      </div>
      {children}
    </section>
  );
}
export function Callout({
  title,
  children,
  tone = "info",
}: {
  title?: string;
  children: ReactNode;
  tone?: "info" | "warn" | "bad";
}) {
  return (
    <aside className={cn("callout", `callout-${tone}`)}>
      <AlertTriangle size={19} aria-hidden="true" />
      <div>
        {title && <h3>{title}</h3>}
        <div>{children}</div>
      </div>
    </aside>
  );
}
export function ToConfirm({ children }: { children?: ReactNode }) {
  return <span className="to-confirm">TO CONFIRM{children && <span> · {children}</span>}</span>;
}
export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="empty-state">{children}</p>;
}
export function DataProblems() {
  if (RESULTS && DATA_PROBLEMS.length === 0) return null;
  return (
    <div role="alert" className="data-problems">
      <h2>
        <AlertTriangle size={22} aria-hidden="true" />
        Data problem — Cannot verify
      </h2>
      <ul>
        {(DATA_PROBLEMS.length ? DATA_PROBLEMS : ["No usable data is available."])
          .slice(0, 8)
          .map((p) => (
            <li key={p}>{p}</li>
          ))}
      </ul>
      {DATA_PROBLEMS.length > 8 && <p>More problems remain in the data file.</p>}
    </div>
  );
}
export function StatTile({
  value,
  label,
  hint,
  tone = "neutral",
}: {
  value: string;
  label: string;
  hint: string;
  tone?: "neutral" | "bad" | "warn";
}) {
  return (
    <Card className={cn("stat-tile", `stat-${tone}`)}>
      <p className="stat-value">{value}</p>
      <h3>{label}</h3>
      <p className="stat-hint">{hint}</p>
    </Card>
  );
}
export interface Column<T> {
  key: string;
  label: string;
  render: (row: T) => ReactNode;
  numeric?: boolean;
}
export function DataTable<T>({
  caption,
  columns,
  rows,
  rowKey,
}: {
  caption: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
}) {
  return (
    <div className="table-wrap">
      <table>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} scope="col" className={c.numeric ? "numeric" : ""}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((c) => (
                <td key={c.key} className={c.numeric ? "numeric" : ""}>
                  {c.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function DecisionsTable({ onlyOpen = false }: { onlyOpen?: boolean }) {
  return (
    <DataTable
      caption={`${APP.name} team decisions`}
      rowKey={(r) => r.id}
      rows={DECISIONS.filter((d) => !onlyOpen || d.status === "to-confirm")}
      columns={[
        { key: "id", label: "ID", render: (r) => <span className="mono muted-text">{r.id}</span> },
        {
          key: "topic",
          label: "Decision",
          render: (r) => (
            <>
              <strong>{r.topic}</strong>
              {r.note && <p className="table-note">{r.note}</p>}
            </>
          ),
        },
        {
          key: "value",
          label: "Current value",
          render: (r) => (
            <>
              {r.status === "to-confirm" && <ToConfirm />}
              <p>{r.value}</p>
            </>
          ),
        },
        {
          key: "status",
          label: "Status",
          render: (r) => (r.status === "confirmed" ? "Confirmed" : "Open"),
        },
        { key: "owner", label: "Owner", render: (r) => r.owner },
      ]}
    />
  );
}
export function NextLink({
  to,
  title,
  description,
  number,
}: {
  to: "/how-it-works" | "/scenarios" | "/trust-limits";
  title: string;
  description: string;
  number: string;
}) {
  return (
    <Link to={to} className="demo-card next-link">
      <span className="eyebrow">{number}</span>
      <ArrowUpRight aria-hidden="true" />
      <h3>{title}</h3>
      <p>{description}</p>
    </Link>
  );
}
