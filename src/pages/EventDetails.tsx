// Page by Mahmoud Mohamed
import type { ReactNode } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, CalendarDays, Clock3, MapPin, Users } from "lucide-react";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import StatusBadge from "../components/ui/StatusBadge";
import { useCampusHub } from "../context/CampusHubContext";
import { formatDate } from "../utils/dateUtils";

export default function EventDetails() {
  const { id } = useParams<{ id: string }>();
  const { events, registerForEvent, notify } = useCampusHub();
  const event = events.find((item) => item.id === id);

  if (!event) return <main className="container-page page-main"><EmptyState title="Event not found" description="The event may have been removed from this browser." action={<Link to="/events" className="text-link">Back to events</Link>} /></main>;
  const currentEvent = event;

  const activeCount = event.registrations.filter((item) => item.status !== "Cancelled").length;
  const full = activeCount >= event.capacity;
  const alreadyRegistered = event.registrations.some((item) => item.email === "student@campus.test" && item.status !== "Cancelled");

  function register() {
    const result = registerForEvent(currentEvent.id);
    notify(result.message, result.success ? "success" : "error");
  }

  return (
    <main className="container-page page-main">
      <Link to="/events" className="back-link"><ArrowLeft size={16} /> Back to events</Link>
      <article className="event-detail">
        <div className="event-detail__cover">
          {event.coverImage ? <img src={event.coverImage} alt={`${event.title} cover`} className="event-detail__cover-image" /> : <div className="event-detail__cover-placeholder">{event.eventName.slice(0, 1)}</div>}
          <div className="event-detail__cover-badges"><StatusBadge status={event.status} /><span className="event-detail__category">{event.category}</span></div>
        </div>
        <div className="event-detail__content">
          <div><p className="event-detail__eyebrow">{event.eventName}</p><h1 className="event-detail__title">{event.title}</h1><p className="event-detail__description">{event.description}</p>
            <div className="event-detail__facts"><Detail icon={<CalendarDays size={18} />} title="Date" value={formatDate(event.date)} /><Detail icon={<Clock3 size={18} />} title="Time" value={`${event.startTime}–${event.endTime}`} /><Detail icon={<MapPin size={18} />} title="Location" value={event.eventType === "Online" ? "Online event" : event.location || "Location to be announced"} /><Detail icon={<Users size={18} />} title="Organizer" value={event.organizerName} /></div>
          </div>
          <aside className="registration-card">
            <p className="registration-card__label">Registration</p><div className="registration-card__seats"><span className="registration-card__number">{Math.max(0, event.capacity - activeCount)}</span><span className="registration-card__caption">seats left</span></div>
            <div className="registration-card__meter"><progress className="registration-card__meter-fill" value={activeCount} max={event.capacity} aria-label={`${activeCount} of ${event.capacity} seats filled`} /></div>
            <p className="registration-card__hint">{activeCount} of {event.capacity} seats filled</p>
            {alreadyRegistered ? <p className="registration-card__success">Demo student registration confirmed.</p> : <Button className="registration-card__button" disabled={event.status !== "Published" || !event.registrationAvailable || full} onClick={register}>{full ? "Event fully booked" : !event.registrationAvailable ? "Registration closed" : event.status !== "Published" ? "Not published" : "Register as demo student"}</Button>}
            <p className="registration-card__disclaimer">Demo action only. This does not contact a server or verify a real student account.</p>
          </aside>
        </div>
      </article>
    </main>
  );
}

function Detail({ icon, title, value }: { icon: ReactNode; title: string; value: string }) {
  return <div className="event-fact"><span className="event-fact__icon">{icon}</span><div><p className="event-fact__label">{title}</p><p className="event-fact__value">{value}</p></div></div>;
}
