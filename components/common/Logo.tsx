import { clsx } from "clsx";

export function Logo({ className, size = "md" }: { className?: string; size?: "sm" | "md" | "lg" }) {
  const sizes = { sm: "text-headline-sm", md: "text-headline-md", lg: "text-headline-lg" };
  return (
    <span className={clsx("font-semibold tracking-tight text-heading-text inline-flex items-center gap-1.5", sizes[size], className)}>
      <span className="h-7 w-7 rounded-md bg-primary-container flex items-center justify-center text-white text-label-md">E</span>
      Enzion
    </span>
  );
}
