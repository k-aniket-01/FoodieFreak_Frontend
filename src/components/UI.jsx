import {
  LoaderCircle,
  Search,
  Plus,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
export function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div className="mb-2 text-xs font-bold uppercase tracking-[.16em] text-orange-600">
          {eyebrow || "FOODIEFREAK"}
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}
export function Button({
  children,
  onClick,
  variant = "primary",
  type = "button",
  disabled = false,
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`btn btn-${variant}`}
    >
      {children}
    </button>
  );
}
export function Card({ children, className = "" }) {
  return <section className={`panel ${className}`}>{children}</section>;
}
export function Loading() {
  return (
    <div className="flex min-h-48 items-center justify-center text-slate-400">
      <LoaderCircle className="animate-spin" size={25} />
      <span className="ml-2 text-sm">Loading...</span>
    </div>
  );
}
export function Empty({
  title = "Nothing here yet",
  description = "Data will appear here once it is available.",
}) {
  return (
    <div className="py-14 text-center">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <Search size={21} />
      </div>
      <div className="font-semibold text-slate-800">{title}</div>
      <p className="mt-1 text-sm text-slate-400">{description}</p>
    </div>
  );
}
export function ErrorState({ message, onRetry }) {
  return (
    <div className="rounded-2xl border border-red-100 bg-red-50 p-5 text-sm text-red-700">
      <div className="flex items-center gap-2 font-semibold">
        <AlertCircle size={17} />
        Unable to load data
      </div>
      <p className="mt-2">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-3 inline-flex items-center gap-2 font-semibold"
        >
          <RefreshCw size={14} />
          Retry
        </button>
      )}
    </div>
  );
}
export function Stat({ label, value, detail, icon: Icon }) {
  return (
    <Card>
      <div className="flex items-start justify-between">
        <div>
          <div className="text-sm text-slate-500">{label}</div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">
            {value ?? "—"}
          </div>
          <div className="mt-1 text-xs text-slate-400">
            {detail}
          </div>
        </div>
        <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
          {Icon && <Icon size={20} />}
        </div>
      </div>
    </Card>
  );
}
export function Field({ label, ...props }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </span>
      <input className="field" {...props} />
    </label>
  );
}
export function SelectField({ label, children, ...props }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </span>
      <select className="field" {...props}>
        {children}
      </select>
    </label>
  );
}
export function DataTable({ columns, rows, empty = "No records found" }) {
  if (!rows?.length) return <Empty title={empty} />;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400">
            {columns.map((c) => (
              <th key={c.key} className="px-4 py-3 font-semibold">
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={row.id ?? i}
              className="border-b border-slate-50 last:border-0 hover:bg-slate-50/70"
            >
              {columns.map((c) => (
                <td key={c.key} className="px-4 py-4 text-slate-600">
                  {c.render
                    ? c.render(row[c.key], row)
                    : String(row[c.key] ?? "—")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
