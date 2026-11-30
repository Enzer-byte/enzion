import { clsx } from "clsx";

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function Avatar({
  name,
  size = "md",
  className,
}: {
  name: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizeMap = { sm: "h-8 w-8 text-label-sm", md: "h-10 w-10 text-label-md", lg: "h-16 w-16 text-headline-sm" };
  return (
    <div
      className={clsx(
        "inline-flex items-center justify-center rounded-full bg-primary-container text-on-primary font-semibold shrink-0",
        sizeMap[size],
        className
      )}
    >
      {initials(name)}
    </div>
  );
}
