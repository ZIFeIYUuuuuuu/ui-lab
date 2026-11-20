import type { ReactNode } from "react";

export function PageHeading({ title, description }: { title: string; description: string }) {
  return <div className="page-heading"><h1>{title}</h1><p>{description}</p></div>;
}

export function EmptyState({ icon, title, description, children }: {
  icon: ReactNode;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <span className="tile-icon">{icon}</span>
      <div><h3>{title}</h3><p>{description}</p></div>
      {children}
    </div>
  );
}
