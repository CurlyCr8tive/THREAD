import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  padded?: boolean;
}

export default function Card({ children, className = "", padded = true }: CardProps) {
  return (
    <div
      className={`rounded-3xl border border-plum-100 bg-paper shadow-[0_2px_10px_rgba(90,60,110,0.06)] ${
        padded ? "p-6 sm:p-7" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
