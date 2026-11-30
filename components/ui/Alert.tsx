import { CheckCircle2, AlertTriangle, XCircle, Info } from "lucide-react";
import { clsx } from "clsx";

type Tone = "success" | "warning" | "error" | "info";

const config: Record<Tone, { icon: typeof Info; classes: string }> = {
  success: { icon: CheckCircle2, classes: "bg-success/10 text-success border-success/20" },
  warning: { icon: AlertTriangle, classes: "bg-warning/10 text-[#92650a] border-warning/30" },
  error: { icon: XCircle, classes: "bg-error/10 text-error border-error/20" },
  info: { icon: Info, classes: "bg-info/10 text-info border-info/20" },
};

export function Alert({
  tone = "info",
  title,
  children,
}: {
  tone?: Tone;
  title: string;
  children?: React.ReactNode;
}) {
  const { icon: Icon, classes } = config[tone];
  return (
    <div className={clsx("flex gap-3 rounded-md border p-4", classes)}>
      <Icon className="h-5 w-5 shrink-0 mt-0.5" />
      <div>
        <p className="text-label-md">{title}</p>
        {children && <p className="text-body-sm mt-0.5 text-body-text">{children}</p>}
      </div>
    </div>
  );
}
