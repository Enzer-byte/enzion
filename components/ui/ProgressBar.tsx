export function ProgressBar({
  value,
  max = 100,
  label,
  className,
}: {
  value: number;
  max?: number;
  label?: string;
  className?: string;
}) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div className={className}>
      {label && (
        <div className="flex justify-between mb-1.5">
          <span className="text-body-sm text-muted-text">{label}</span>
          <span className="text-label-md text-heading-text">{pct}%</span>
        </div>
      )}
      <div className="h-2 w-full rounded-full bg-primary-light overflow-hidden">
        <div
          className="h-full rounded-full bg-primary-container transition-all duration-300"
          style={{ width: `${pct}%` }}
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
    </div>
  );
}
