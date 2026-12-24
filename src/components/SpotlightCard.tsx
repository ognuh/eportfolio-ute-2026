"use client";

import React, { useCallback } from "react";

interface SpotlightCardProps extends React.HTMLAttributes<HTMLElement> {
  as?: "div" | "article" | "section";
  children: React.ReactNode;
}

export function SpotlightCard({
  as = "div",
  className = "",
  onPointerMove,
  children,
  ...rest
}: SpotlightCardProps) {
  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType === "mouse") {
        const el = e.currentTarget;
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
        el.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
      }
      onPointerMove?.(e);
    },
    [onPointerMove]
  );

  const combinedClassName = `spotlight-card ${className}`.trim();

  if (as === "article") {
    return (
      <article
        className={combinedClassName}
        onPointerMove={handlePointerMove}
        {...rest}
      >
        {children}
      </article>
    );
  }

  if (as === "section") {
    return (
      <section
        className={combinedClassName}
        onPointerMove={handlePointerMove}
        {...rest}
      >
        {children}
      </section>
    );
  }

  return (
    <div
      className={combinedClassName}
      onPointerMove={handlePointerMove}
      {...rest}
    >
      {children}
    </div>
  );
}
