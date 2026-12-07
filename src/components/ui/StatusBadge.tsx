import { tr } from "../../i18n";
import type { EventStatus, RegistrationStatus } from "../../types/event.types";
import type { RequestStatus } from "../../types/request.types";

type Status = EventStatus | RequestStatus | RegistrationStatus;

export default function StatusBadge({ status }: { status: Status }) {
  const modifier = status.toLowerCase().replaceAll(" ", "-");
  return <span className={`status-badge status-badge--${modifier}`}>{tr(status)}</span>;
}
