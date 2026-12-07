import { tr } from "../i18n";
import { CalendarDays, Clock3, MapPin, Users } from "lucide-react";
import { Link } from "react-router-dom";
import type { CampusEventWithRegistrations } from "../types/event.types";
import { formatDate } from "../utils/dateUtils";
import { confirmedRegistrationCount } from "../utils/studentUtils";
import StatusBadge from "./ui/StatusBadge";

export default function EventCard({ event, organizerView = false, detailsPath }: { event: CampusEventWithRegistrations; organizerView?: boolean; detailsPath?: (eventId: string) => string }) {
  const confirmedCount = confirmedRegistrationCount(event);
  const seatsLeft = Math.max(0, event.capacity - confirmedCount);
  const eventUrl = detailsPath?.(event.id) ?? `/events/${event.id}`;
  return (
    <article className="event-card">
      <Link to={eventUrl} className="event-card__link" aria-label={tr("View {{title}}", { title: tr(event.title) })}>
        <div className="event-card__media">
          {event.coverImage ? <img src={event.coverImage} alt={tr("{{title}} cover", { title: tr(event.title) })} className="event-card__cover" /> : <div className="event-card__placeholder">{tr(event.eventName).slice(0, 1)}</div>}
          <div className="event-card__status"><StatusBadge status={event.status} /></div>
          {event.logo && <img src={event.logo} alt={tr("{{title}} logo", { title: tr(event.eventName) })} className="event-card__logo" />}
        </div>
      </Link>
      <div className="event-card__body">
        <p className="event-card__category">{tr(event.category)}</p>
        <h3 className="event-card__title"><Link to={eventUrl}>{tr(event.title)}</Link></h3>
        <p className="event-card__description">{tr(event.description)}</p>
        <div className="event-card__meta">
          <p className="event-card__meta-item"><CalendarDays size={15} className="event-card__meta-icon" />{formatDate(event.date)}</p>
          <p className="event-card__meta-item"><Clock3 size={15} className="event-card__meta-icon" />{event.startTime}–{event.endTime}</p>
          <p className="event-card__meta-item"><MapPin size={15} className="event-card__meta-icon" />{event.eventType === "Online" ? tr("Online event") : tr(event.location || "Location to be announced")}</p>
          <p className="event-card__meta-item"><Users size={15} className="event-card__meta-icon" />{seatsLeft ? tr("{{count}} seats left", { count: seatsLeft }) : tr("Fully booked")}</p>
          <p className="event-card__organizer">{tr("Organized by")}{" "}{tr(event.organizerName)}</p>
        </div>
        {!organizerView && <Link to={eventUrl} className="button button--secondary event-card__details">{tr("View details")}</Link>}
      </div>
      {organizerView && event.organizerId === "organizer-demo" && <div className="event-card__actions">
        <Link to={`/organizer/events/${event.id}/edit`} className="event-card__action">{tr("Edit event")}</Link>
        <Link to={`/organizer/events/${event.id}/attendees`} className="event-card__action">{tr("Attendees")}</Link>
      </div>}
    </article>
  );
}
