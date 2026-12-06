import { CalendarDays, Clock3, MapPin, Users } from "lucide-react";
import { Link } from "react-router-dom";
import type { CampusEvent } from "../types/event.types";
import { formatDate } from "../utils/dateUtils";
import StatusBadge from "./ui/StatusBadge";

export default function EventCard({ event, organizerView = false }: { event: CampusEvent; organizerView?: boolean }) {
  const activeCount = event.registrations.filter((registration) => registration.status !== "Cancelled").length;
  return (
    <article className="event-card">
      <Link to={`/events/${event.id}`} className="event-card__link">
        <div className="event-card__media">
          {event.coverImage ? <img src={event.coverImage} alt={`${event.title} cover`} className="event-card__cover" /> : <div className="event-card__placeholder">{event.eventName.slice(0, 1)}</div>}
          <div className="event-card__status"><StatusBadge status={event.status} /></div>
          {event.logo && <img src={event.logo} alt={`${event.eventName} logo`} className="event-card__logo" />}
        </div>
        <div className="event-card__body">
          <p className="event-card__category">{event.category}</p>
          <h3 className="event-card__title">{event.title}</h3>
          <div className="event-card__meta">
            <p className="event-card__meta-item"><CalendarDays size={15} className="event-card__meta-icon" />{formatDate(event.date)}</p>
            <p className="event-card__meta-item"><Clock3 size={15} className="event-card__meta-icon" />{event.startTime}–{event.endTime}</p>
            <p className="event-card__meta-item"><MapPin size={15} className="event-card__meta-icon" />{event.eventType === "Online" ? "Online event" : event.location}</p>
            <p className="event-card__meta-item"><Users size={15} className="event-card__meta-icon" />{activeCount} / {event.capacity} registered</p>
          </div>
        </div>
      </Link>
      {organizerView && event.organizerId === "organizer-demo" && <div className="event-card__actions">
        <Link to={`/organizer/events/${event.id}/edit`} className="event-card__action">Edit event</Link>
        <Link to={`/organizer/events/${event.id}/attendees`} className="event-card__action">Attendees</Link>
      </div>}
    </article>
  );
}
