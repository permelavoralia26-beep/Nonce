import type { ReactElement, ReactNode } from "react";

import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  tone: "light" | "dark";
  children?: ReactNode;
  id?: string;
}

/** tone = colore dello sfondo della sezione */
export function SectionHeading({ eyebrow, title, tone, children, id }: SectionHeadingProps): ReactElement {
  return (
    <div className="max-w-2xl">
      <p
        className={cn(
          "mb-3 text-xs font-bold tracking-[0.25em] uppercase",
          tone === "dark" ? "text-gold-light" : "text-bordeaux",
        )}
      >
        {eyebrow}
      </p>
      <h2 id={id} className="text-4xl sm:text-5xl md:text-6xl">
        {title}
      </h2>
      {children ? (
        <div className={cn("mt-5 text-base leading-relaxed sm:text-lg", tone === "dark" ? "text-muted-dark" : "text-muted-light")}>
          {children}
        </div>
      ) : null}
    </div>
  );
}
