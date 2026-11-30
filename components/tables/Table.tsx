import { clsx } from "clsx";

export function Table({ children }: { children: React.ReactNode }) {
  return (
    <div className="card-elevated overflow-x-auto">
      <table className="w-full text-left border-collapse">{children}</table>
    </div>
  );
}

export function THead({ children }: { children: React.ReactNode }) {
  return (
    <thead>
      <tr className="border-b border-border-subtle bg-surface-container-low">{children}</tr>
    </thead>
  );
}

export function TH({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <th className={clsx("px-4 py-3 text-label-sm text-muted-text uppercase tracking-wide font-semibold whitespace-nowrap", className)}>
      {children}
    </th>
  );
}

export function TR({ children, className, ...props }: React.HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr className={clsx("border-b border-border-subtle last:border-0 hover:bg-surface-container-low/60 transition-colors", className)} {...props}>
      {children}
    </tr>
  );
}

export function TD({ children, className }: { children: React.ReactNode; className?: string }) {
  return <td className={clsx("px-4 py-3.5 text-body-sm text-body-text whitespace-nowrap", className)}>{children}</td>;
}
