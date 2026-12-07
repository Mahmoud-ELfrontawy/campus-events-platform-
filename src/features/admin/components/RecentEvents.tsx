import { tr } from "../../../i18n";
import { ArrowRight, CalendarDays } from "lucide-react";
import { Link } from "react-router-dom";
import StatusBadge from "../../../components/ui/StatusBadge";
import type { CampusEventWithRegistrations } from "../../../types/event.types";
import { formatDate } from "../../../utils/dateUtils";
import { confirmedRegistrationCount } from "../../../utils/studentUtils";

export default function RecentEvents({ events }: { events: CampusEventWithRegistrations[] }) {
  const recent = [...events].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  return <section className="admin-recent-panel" aria-labelledby="admin-recent-events-title">
    <div className="admin-recent-panel__heading"><div><h2 id="admin-recent-events-title">{tr("Recent events")}</h2><p>{tr("Latest events added to CampusHub.")}</p></div><Link className="text-link" to="/admin/events">{tr("Manage events")}<ArrowRight size={15} /></Link></div>
    {recent.length ? <ul className="admin-recent-list">{recent.map((event) => <li key={event.id} className="admin-recent-event">
      <span className="admin-recent-event__image">{event.coverImage ? <img src={event.coverImage} alt="" /> : <CalendarDays size={18} />}</span>
      <div className="admin-recent-event__main"><Link to={`/admin/events/${event.id}`} className="admin-recent-event__title">{tr(event.title)}</Link><span>{tr(event.organizerName)} · {formatDate(event.date)} · {tr("{{count}} confirmed", { count: confirmedRegistrationCount(event) })}</span></div>
      <StatusBadge status={event.status} />
    </li>)}</ul> : <p className="admin-recent-empty">{tr("No events found")}</p>}
  </section>;
}
