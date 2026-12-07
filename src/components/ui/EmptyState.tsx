import { tr } from "../../i18n";
import type { ReactNode } from "react";

export default function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="empty-state">
      <h3 className="empty-state__title">{tr(title)}</h3>
      <p className="empty-state__description">{tr(description)}</p>
      {action && <div className="empty-state__action">{action}</div>}
    </div>
  );
}
