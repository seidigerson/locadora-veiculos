import type { ReactNode } from "react";

interface CardProps {
  titulo: string;
  children: ReactNode;
}

export function Card({ titulo, children }: CardProps) {
  return (
    <div className="card mb-3 shadow-sm">
      <div className="card-header fw-bold">{titulo}</div>
      <div className="card-body">{children}</div>
    </div>
  );
}