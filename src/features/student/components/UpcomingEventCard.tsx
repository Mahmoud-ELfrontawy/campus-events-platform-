import { tr } from "../../../i18n";
import { CalendarDays, Clock3, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import type { CampusEvent, CampusRegistration } from "../../../types/event.types";
import { formatDate } from "../../../utils/dateUtils";
import StatusBadge from "../../../components/ui/StatusBadge";

export default function UpcomingEventCard({ event, registration }: { event: CampusEvent; registration: CampusRegistration }) {
  return <article className="student-event-card">
    <Link className="student-event-card__image" to={`/student/events/${event.id}`} aria-label={tr("View {{title}}", { title: tr(event.title) })}>
      {event.coverImage ? <img src={event.coverImage} alt={tr("{{title}} cover", { title: tr(event.title) })} /> : <span>{tr(event.eventName).slice(0, 1)}</span>}
    </Link>
    <div className="student-event-card__body">
      <div className="student-event-card__top"><span className="student-event-card__category">{tr(event.category)}</span><StatusBadge status={registration.status} /></div>
      <h3><Link to={`/student/events/${event.id}`}>{tr(event.title)}</Link></h3>
      <p><CalendarDays size={15} />{formatDate(event.date)}</p>
      <p><Clock3 size={15} />{event.startTime}–{event.endTime}</p>
      <p><MapPin size={15} />{event.eventType === "Online" ? tr("Online event") : tr(event.location || "Location to be announced")}</p>
      <Link className="student-event-card__action" to={`/student/events/${event.id}`}>{tr("View details")}</Link>
    </div>
  </article>;
}
