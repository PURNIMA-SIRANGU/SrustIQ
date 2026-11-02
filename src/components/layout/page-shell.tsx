import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageShellProps {
  eyebrow?: string;
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export function PageShell({
  eyebrow,
  title,
  description,
  children,
  className,
}: PageShellProps) {
  return (
    <div className={cn("max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24", className)}>
      {(eyebrow || title || description) && (
        <div className="max-w-3xl mb-12 space-y-4">
          {eyebrow && (
            <span className="text-xs font-semibold uppercase tracking-widest text-srustiq-violet">
              {eyebrow}
            </span>
          )}
          {title && (
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-primary">
              {title}
            </h1>
          )}
          {description && (
            <p className="text-secondary text-base sm:text-lg leading-relaxed">
              {description}
            </p>
          )}
        </div>
      )}
      {children}
    </div>
  );
}