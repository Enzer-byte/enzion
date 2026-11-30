import { Flag } from "lucide-react";
import { clsx } from "clsx";

export function QuestionNavPanel({
  total,
  current,
  answered,
  flagged,
  onJump,
}: {
  total: number;
  current: number;
  answered: Set<number>;
  flagged: Set<number>;
  onJump: (index: number) => void;
}) {
  return (
    <div className="card-elevated p-4">
      <p className="text-label-md text-heading-text mb-3">Questions</p>
      <div className="grid grid-cols-5 gap-2">
        {Array.from({ length: total }).map((_, i) => (
          <button
            key={i}
            onClick={() => onJump(i)}
            className={clsx(
              "relative h-9 w-9 rounded-md text-body-sm font-medium transition-colors",
              i === current
                ? "bg-primary-container text-white"
                : answered.has(i)
                ? "bg-primary-light text-primary"
                : "bg-surface-container-low text-muted-text hover:bg-surface-container"
            )}
          >
            {i + 1}
            {flagged.has(i) && (
              <Flag className="absolute -top-1.5 -right-1.5 h-3 w-3 fill-warning text-warning" />
            )}
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-1.5 mt-4 pt-4 border-t border-border-subtle text-body-sm text-muted-text">
        <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-primary-light" /> Answered</span>
        <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-surface-container-low border border-border-subtle" /> Unanswered</span>
        <span className="flex items-center gap-2"><Flag className="h-3 w-3 fill-warning text-warning" /> Flagged</span>
      </div>
    </div>
  );
}
