import { tr } from "../../../i18n";
import type { ReactNode } from "react";

export interface AdminStatItem {
  label: string;
  value: number;
  icon: ReactNode;
  tone?: "blue" | "cyan" | "green" | "amber" | "purple" | "red";
}

export default function AdminStatsGrid({ items, className = "" }: { items: AdminStatItem[]; className?: string }) {
  return <div className={`admin-stats-grid${className ? ` ${className}` : ""}`}>
    {items.map(({ label, value, icon, tone = "blue" }) => <article className="admin-stat-card" key={label}>
      <span className={`admin-stat-card__icon admin-stat-card__icon--${tone}`} aria-hidden="true">{icon}</span>
      <span className="admin-stat-card__value">{value.toLocaleString()}</span>
      <span className="admin-stat-card__label">{tr(label)}</span>
    </article>)}
  </div>;
}
