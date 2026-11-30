import { clsx } from "clsx";

type Tone = "success" | "warning" | "error" | "info" | "neutral" | "primary";

const toneStyles: Record<Tone, string> = {
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-[#92650a]",
  error: "bg-error/10 text-error",
  info: "bg-info/10 text-info",
  neutral: "bg-secondary-container text-on-secondary-container",
  primary: "bg-primary-light text-primary",
};

export function Badge({
  tone = "neutral",
  children,
  className,
}: {
  tone?: Tone;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-label-sm",
        toneStyles[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
