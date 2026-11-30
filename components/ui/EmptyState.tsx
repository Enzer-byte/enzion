import { LucideIcon } from "lucide-react";
import { Button } from "./Button";

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      <div className="h-16 w-16 rounded-full bg-primary-light flex items-center justify-center mb-4">
        <Icon className="h-7 w-7 text-primary-container" strokeWidth={2} />
      </div>
      <h3 className="text-headline-sm text-heading-text mb-1.5">{title}</h3>
      <p className="text-body-md text-muted-text max-w-sm mb-6">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction}>{actionLabel}</Button>
      )}
    </div>
  );
}
