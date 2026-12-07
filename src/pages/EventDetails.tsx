// Page by Mahmoud Mohamed
import { tr } from "../i18n";
import type { ReactNode } from "react";
import { useLocation, useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft, CalendarDays, CheckCircle2, Clock3, Globe2, MapPin, Users } from "lucide-react";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import StatusBadge from "../components/ui/StatusBadge";
import { useCampusHub } from "../context/CampusHubContext";
import { formatDate } from "../utils/dateUtils";
import { confirmedRegistrationCount, eventHasEnded, isStudentRegistration } from "../utils/studentUtils";

export default function EventDetails() {
  const { id, eventId } = useParams<{ id?: string; eventId?: string }>();
  const location = useLocation();
  const isStudentRoute = location.pathname.startsWith("/student/events/");
  const browsePath = isStudentRoute ? "/student/events" : "/events";
  const { events, registerForEvent, notify, studentProfile, currentUser, logout } = useCampusHub();
  const navigate = useNavigate();
  const event = events.find((item) => item.id === (eventId ?? id));

  if (!event || (isStudentRoute && event.status === "Draft")) {
    return <main className="container-page page-main"><EmptyState title={"Event not found"} description="This event is unavailable or may have been removed from this browser." action={<Link to={browsePath} className="text-link">{tr("Back to events")}</Link>} /></main>;
  }
  const currentEvent = event;

  const confirmedCount = confirmedRegistrationCount(event);
  const seatsLeft = Math.max(0, event.capacity - confirmedCount);
  const full = confirmedCount >= event.capacity;
  const ended = eventHasEnded(event);
  const studentRegistration = currentUser?.role === "Student" ? event.registrations.find((registration) => isStudentRegistration(registration, studentProfile) && registration.status !== "Cancelled") : undefined;
  const galleryImages = [...new Set(event.images.filter((image) => image && image !== event.coverImage))];
  const canRegister = currentUser?.role === "Student" && event.status === "Published" && event.registrationAvailable && !ended && !full && !studentRegistration;

  function register() {
    const result = registerForEvent(currentEvent.id);
    notify(result.message, result.success ? "success" : "error");
  }

  let registrationMessage = "";
  if (event.status === "Cancelled") registrationMessage = "This event has been cancelled.";
  else if (ended) registrationMessage = "Registration is closed because this event has ended.";
  else if (studentRegistration) registrationMessage = "Your registration is on this event.";
  else if (full) registrationMessage = "This event is fully booked.";
  else if (!event.registrationAvailable) registrationMessage = "Registration is currently closed.";
  else if (event.status !== "Published") registrationMessage = "This event is not open to students.";
  else if (!currentUser) registrationMessage = "Sign in with a student account to register.";
  else if (currentUser.role !== "Student") registrationMessage = "A student account is required to register.";
  const unavailableAction = tr(event.status === "Cancelled" ? "Event cancelled" : ended ? "Registration closed" : full ? "Fully booked" : event.status !== "Published" ? "Not published" : "Registration closed");

  function switchAccountToStudent() {
    logout();
    notify("Log out first, then sign in with a student account.", "info");
    navigate("/login");
  }

  return <main className="container-page page-main">
    <Link to={browsePath} className="back-link"><ArrowLeft size={16} /> {" "}{tr("Back to events")}</Link>
    <article className="event-detail">
      <header className="event-detail__cover">
        {event.coverImage ? <img src={event.coverImage} alt={tr("{{title}} cover", { title: tr(event.title) })} className="event-detail__cover-image" /> : <div className="event-detail__cover-placeholder">{tr(event.eventName).slice(0, 1)}</div>}
        <div className="event-detail__cover-badges"><StatusBadge status={event.status} /><span className="event-detail__category">{tr(event.category)}</span></div>
        {event.logo && <img className="event-detail__logo" src={event.logo} alt={tr("{{title}} logo", { title: tr(event.eventName) })} />}
      </header>

      <div className="event-detail__content">
        <div className="event-detail__main">
          <p className="event-detail__eyebrow">{tr(event.eventName)}</p>
          <h1 className="event-detail__title">{tr(event.title)}</h1>
          <p className="event-detail__organizer">{tr("Organized by")}{" "}<strong>{tr(event.organizerName)}</strong></p>
          <p className="event-detail__description">{tr(event.description)}</p>

          <section className="event-detail__information" aria-labelledby="event-information-title">
            <h2 id="event-information-title">{tr("Event information")}</h2>
            <div className="event-detail__facts">
              <Detail icon={<CalendarDays size={18} />} title={tr("Date")} value={formatDate(event.date)} />
              <Detail icon={<Clock3 size={18} />} title={tr("Time")} value={`${event.startTime} – ${event.endTime}`} />
              <Detail icon={event.eventType === "Online" ? <Globe2 size={18} /> : <MapPin size={18} />} title={tr("Event type")} value={tr(event.eventType)} />
              {event.eventType === "Online"
                ? <Detail icon={<Globe2 size={18} />} title={tr("Meeting information")} value={event.meetingUrl ? <a href={event.meetingUrl} target="_blank" rel="noreferrer">{tr("Open meeting link")}</a> : tr("Meeting details will be shared by the organizer")} />
                : <Detail icon={<MapPin size={18} />} title={tr("Location")} value={tr(event.location || "Location to be announced")} />}
              <Detail icon={<Users size={18} />} title={tr("Total capacity")} value={tr("{{count}} students", { count: event.capacity })} />
              <Detail icon={<CheckCircle2 size={18} />} title={tr("Confirmed registrations")} value={tr("{{count}} students", { count: confirmedCount })} />
            </div>
          </section>

          {galleryImages.length > 0 && <section className="event-detail-gallery" aria-label={tr("Event photos")}><h2>{tr("Event photos")}</h2><div>{galleryImages.map((image, index) => <img key={`${image}-${index}`} src={image} alt={tr("{{title}} photo {{index}}", { title: tr(event.title), index: index + 1 })} loading="lazy" />)}</div></section>}
        </div>

        <aside className="registration-card" aria-label={tr("Event registration")}>
          <p className="registration-card__label">{tr("Registration")}</p>
          <div className="registration-card__seats"><span className="registration-card__number">{seatsLeft}</span><span className="registration-card__caption">{tr("seats left")}</span></div>
          <div className="registration-card__meter"><progress className="registration-card__meter-fill" value={Math.min(event.capacity, confirmedCount)} max={Math.max(1, event.capacity)} aria-label={tr("{{count}} of {{total}} confirmed registrations", { count: confirmedCount, total: event.capacity })} /></div>
          <p className="registration-card__hint">{confirmedCount} {" "}{tr("of")}{" "}{event.capacity} {" "}{tr("confirmed")}</p>
          {canRegister
            ? <Button className="registration-card__button" onClick={register}>{tr("Register for event")}</Button>
            : studentRegistration && event.status !== "Cancelled"
              ? <div className="registration-card__success"><CheckCircle2 size={17} /><span>{tr(registrationMessage)}</span><StatusBadge status={studentRegistration.status} /><Link to="/my-registrations">{tr("View my registrations")}</Link></div>
              : !currentUser && event.status === "Published" && !ended && !full && event.registrationAvailable
                ? <Link to="/login" className="button button--primary registration-card__button">{tr("Log in to register")}</Link>
                : currentUser && currentUser.role !== "Student" && event.status === "Published" && !ended && !full && event.registrationAvailable
                  ? <div className="registration-card__notice"><p>{tr(registrationMessage)}</p><Button className="registration-card__button" onClick={switchAccountToStudent}>{tr("Switch to student account")}</Button></div>
              : <><div className={`registration-card__notice${event.status === "Cancelled" ? " registration-card__notice--cancelled" : ""}`} role="status">{tr(registrationMessage)}</div><Button variant="secondary" className="registration-card__button" disabled>{unavailableAction}</Button></>}
          {!canRegister && !studentRegistration && event.status === "Published" && !ended && !full && !event.registrationAvailable && <Link className="registration-card__secondary-link" to={browsePath}>{tr("Browse other events")}</Link>}
          <p className="registration-card__disclaimer">{tr("Registration is a CampusHub demo action saved in this browser.")}</p>
        </aside>
      </div>
    </article>
  </main>;
}

function Detail({ icon, title, value }: { icon: ReactNode; title: string; value: ReactNode }) {
  return <div className="event-fact"><span className="event-fact__icon">{icon}</span><div><p className="event-fact__label">{title}</p><p className="event-fact__value">{value}</p></div></div>;
}
