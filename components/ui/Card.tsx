import { HTMLAttributes } from "react";
import { clsx } from "clsx";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  padding?: "none" | "sm" | "md";
}

export function Card({ className, hoverable, padding = "md", children, ...props }: CardProps) {
  return (
    <div
      className={clsx(
        "card-elevated",
        hoverable && "card-elevated-hover cursor-pointer",
        padding === "md" && "p-6",
        padding === "sm" && "p-4",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
