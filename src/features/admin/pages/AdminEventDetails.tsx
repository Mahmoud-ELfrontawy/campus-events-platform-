// Page by Mahmoud Mohamed
import { tr } from "../../../i18n";
import { ArrowLeft, CalendarDays, Clock3, ExternalLink, MapPin, Users } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useState, type ReactNode } from "react";
import Button from "../../../components/ui/Button";
import EmptyState from "../../../components/ui/EmptyState";
import ModuleLayout from "../../../components/ModuleLayout";
import StatusBadge from "../../../components/ui/StatusBadge";
import EventModerationDialog from "../components/EventModerationDialog";
import { useCampusHub } from "../../../context/CampusHubContext";
import type { EventStatus } from "../../../types/event.types";
import { formatDate } from "../../../utils/dateUtils";
import { confirmedRegistrationCount } from "../../../utils/studentUtils";
import { adminLinks } from "../adminLinks";

export default function AdminEventDetails() {
  const { eventId } = useParams<{ eventId: string }>();
  const { events, setEventStatus, notify } = useCampusHub();
  const [moderationStatus, setModerationStatus] = useState<EventStatus | null>(null);
  const event = events.find((item) => item.id === eventId);

  if (!event) return <ModuleLayout title={"Event Details"} subtitle="Review event information and moderation status." links={adminLinks}>
    <EmptyState title={"Event not found"} description="This event is no longer available in the shared demo data." action={<Link className="text-link" to="/admin/events">{tr("Back to events")}</Link>} />
  </ModuleLayout>;

  const activeEvent = event;
  const confirmed = confirmedRegistrationCount(activeEvent);
  const seatsLeft = Math.max(0, activeEvent.capacity - confirmed);
  const nextStatus = nextModerationStatus(activeEvent.status);

  function moderate() {
    if (!moderationStatus) return;
    const result = setEventStatus(activeEvent.id, moderationStatus);
    if (!result.success) {
      notify(result.message, "error");
      setModerationStatus(null);
      return;
    }
    notify(result.message);
    setModerationStatus(null);
  }

  return <ModuleLayout title={"Event Details"} subtitle="Review the event record, registration totals and moderation options." links={adminLinks}>
    <div className="admin-event-detail-toolbar"><Link to="/admin/events" className="back-link"><ArrowLeft size={16} />{tr("Back to events")}</Link><div className="admin-event-detail-toolbar__actions">
      {activeEvent.status === "Published" && <Link className="button button--secondary" to={`/events/${activeEvent.id}`}>{tr("Student view")}<ExternalLink size={15} /></Link>}
      {nextStatus && <Button variant={nextStatus === "Cancelled" ? "danger" : "primary"} onClick={() => setModerationStatus(nextStatus)}>{tr(moderationAction(nextStatus))}</Button>}
    </div></div>

    <section className="admin-event-detail-hero">
      <div className="admin-event-detail-hero__image">{activeEvent.coverImage ? <img src={activeEvent.coverImage} alt={tr("{{title}} cover image", { title: tr(activeEvent.title) })} /> : <CalendarDays size={34} />}</div>
      <div className="admin-event-detail-hero__copy"><div className="admin-event-detail-hero__badges"><span className="admin-event-detail-hero__category">{tr(activeEvent.category)}</span><StatusBadge status={activeEvent.status} /></div><h2>{tr(activeEvent.title)}</h2><p>{tr(activeEvent.eventName)}</p><span>{tr("Event ID")}: {activeEvent.id}</span></div>
    </section>

    <section className="admin-event-detail-grid">
      <article className="admin-event-information">
        <div className="admin-event-information__heading"><h2>{tr("Event information")}</h2><span>{tr("Updated")}: {formatDate(activeEvent.updatedAt)}</span></div>
        <p className="admin-event-information__description">{tr(activeEvent.description)}</p>
        <div className="admin-event-facts">
          <Fact icon={<CalendarDays size={17} />} label="Date" value={formatDate(activeEvent.date)} />
          <Fact icon={<Clock3 size={17} />} label="Time" value={`${activeEvent.startTime}–${activeEvent.endTime}`} />
          <Fact icon={<MapPin size={17} />} label="Event type" value={tr(activeEvent.eventType)} />
          <Fact icon={<MapPin size={17} />} label={activeEvent.eventType === "Online" ? "Meeting link" : "Location"} value={activeEvent.eventType === "Online" ? activeEvent.meetingUrl ?? tr("Not provided") : tr(activeEvent.location ?? "Not provided")} href={activeEvent.eventType === "Online" ? activeEvent.meetingUrl : undefined} />
          <Fact icon={<Users size={17} />} label="Organizer" value={tr(activeEvent.organizerName)} />
        </div>
        {activeEvent.images.length > 0 && <div className="admin-event-gallery">{activeEvent.images.map((image, index) => <img key={`${activeEvent.id}-image-${index}`} src={image} alt={tr("Additional event photo {{index}}", { index: index + 1 })} />)}</div>}
      </article>
      <aside className="admin-event-registration-summary">
        <h2>{tr("Registration overview")}</h2>
        <div><span>{tr("Confirmed registrations")}</span><strong>{confirmed.toLocaleString()} <small>/ {activeEvent.capacity.toLocaleString()}</small></strong></div>
        <div><span>{tr("Seats remaining")}</span><strong>{seatsLeft.toLocaleString()}</strong></div>
        <div><span>{tr("Registration")}</span><strong>{tr(activeEvent.registrationAvailable ? "Open" : "Closed")}</strong></div>
        <div><span>{tr("Views")}</span><strong>{tr("Not tracked")}</strong></div>
        <div><span>{tr("Organizer edits")}</span><strong>{tr("Not tracked")}</strong></div>
        <p>{tr("Registration totals include confirmed records only. Views and organizer edits are not tracked in this demo.")}</p>
      </aside>
    </section>
    {moderationStatus && <EventModerationDialog event={activeEvent} status={moderationStatus} onCancel={() => setModerationStatus(null)} onConfirm={moderate} />}
  </ModuleLayout>;
}

function nextModerationStatus(status: EventStatus): EventStatus | null {
  if (status === "Draft") return "Published";
  if (status === "Published") return "Cancelled";
  if (status === "Cancelled") return "Draft";
  return null;
}

function moderationAction(status: EventStatus) {
  if (status === "Published") return "Publish event";
  if (status === "Cancelled") return "Cancel event";
  return "Restore as draft";
}

function Fact({ icon, label, value, href }: { icon: ReactNode; label: string; value: string; href?: string }) {
  return <div className="admin-event-fact"><span>{icon}</span><div><small>{tr(label)}</small>{href ? <a href={href} target="_blank" rel="noreferrer">{value}</a> : <strong>{value}</strong>}</div></div>;
}
