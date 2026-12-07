import { tr } from "../../../i18n";
import type { ReactNode } from "react";

export default function StudentStatsCard({ label, value, detail, icon, tone }: { label: string; value: number; detail: string; icon: ReactNode; tone: "blue" | "cyan" | "purple" | "amber" }) {
  return <article className="student-stat-card">
    <span className={`student-stat-card__icon student-stat-card__icon--${tone}`}>{icon}</span>
    <div><p className="student-stat-card__label">{tr(label)}</p><p className="student-stat-card__value">{value}</p><p className="student-stat-card__detail">{tr(detail)}</p></div>
  </article>;
}
