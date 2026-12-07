import { tr } from "../../../i18n";
import { ArrowUpRight, CalendarDays, Clock3, MapPin, Users } from "lucide-react";
import { Link } from "react-router-dom";
import type { CampusEventWithRegistrations } from "../../../types/event.types";
import { formatDate } from "../../../utils/dateUtils";
import { confirmedRegistrationCount } from "../../../utils/studentUtils";

export default function RecommendedEventCard({ event }: { event: CampusEventWithRegistrations }) {
  const seatsLeft = Math.max(0, event.capacity - confirmedRegistrationCount(event));

  return <article className="student-recommend-card">
    <Link className="student-recommend-card__image" to={`/student/events/${event.id}`} aria-label={tr("View {{title}}", { title: tr(event.title) })}>
      {event.coverImage ? <img src={event.coverImage} alt={tr("{{title}} cover", { title: tr(event.title) })} /> : <span>{tr(event.eventName).slice(0, 1)}</span>}
    </Link>
    <div className="student-recommend-card__body">
      <span className="student-event-card__category">{tr(event.category)}</span>
      <h3><Link to={`/student/events/${event.id}`}>{tr(event.title)}</Link></h3>
      <p className="student-recommend-card__description">{tr(event.description)}</p>
      <div className="student-recommend-card__facts"><span><CalendarDays size={14} />{formatDate(event.date)}</span><span><Clock3 size={14} />{event.startTime}</span><span><MapPin size={14} />{event.eventType === "Online" ? tr("Online") : tr(event.location || "TBA")}</span><span><Users size={14} />{tr("{{count}} seats left", { count: seatsLeft })}</span></div>
      <Link className="student-recommend-card__action" to={`/student/events/${event.id}`}>{tr("Explore event")}{" "}<ArrowUpRight size={15} /></Link>
    </div>
  </article>;
}
