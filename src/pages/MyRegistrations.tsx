// Page by Mahmoud Mohamed
import { tr } from "../i18n";
import { useMemo, useState } from "react";
import { BadgeCheck, CalendarCheck2, CalendarDays, Clock3, MapPin, XCircle } from "lucide-react";
import { Link } from "react-router-dom";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import ModuleLayout from "../components/ModuleLayout";
import StatusBadge from "../components/ui/StatusBadge";
import StudentStatsCard from "../features/student/components/StudentStatsCard";
import { studentLinks } from "../features/student/studentLinks";
import { useCampusHub } from "../context/CampusHubContext";
import type { RegistrationWithEvent } from "../services/registrationService";
import { getStudentRegistrations } from "../services/registrationService";
import { formatDate, formatDateTime } from "../utils/dateUtils";
import { eventHasEnded } from "../utils/studentUtils";

type RegistrationFilter = "all" | "upcoming" | "completed" | "cancelled";

function isUpcoming(item: RegistrationWithEvent) {
  return item.registration.status === "Confirmed" && item.event.status === "Published" && !eventHasEnded(item.event);
}

function isCompleted(item: RegistrationWithEvent) {
  return item.registration.status === "Confirmed" && eventHasEnded(item.event);
}

export default function MyRegistrations() {
  const { events, registrations, currentUser, cancelRegistration, notify } = useCampusHub();
  const [filter, setFilter] = useState<RegistrationFilter>("all");
  const mine = useMemo(() => getStudentRegistrations(events, registrations, currentUser), [events, registrations, currentUser]);
  const confirmedCount = mine.filter(({ registration }) => registration.status === "Confirmed").length;
  const upcomingCount = mine.filter(isUpcoming).length;
  const completedCount = mine.filter(isCompleted).length;
  const cancelledCount = mine.filter(({ registration }) => registration.status === "Cancelled").length;
  const filtered = mine.filter((item) => {
    if (filter === "upcoming") return isUpcoming(item);
    if (filter === "completed") return isCompleted(item);
    if (filter === "cancelled") return item.registration.status === "Cancelled";
    return true;
  }).sort((a, b) => new Date(`${a.event.date}T${a.event.startTime}`).getTime() - new Date(`${b.event.date}T${b.event.startTime}`).getTime());

  const tabs: { id: RegistrationFilter; label: string }[] = [
    { id: "all", label: tr("All") },
    { id: "upcoming", label: tr("Upcoming") },
    { id: "completed", label: tr("Completed") },
    { id: "cancelled", label: tr("Cancelled") },
  ];

  function cancel(item: RegistrationWithEvent) {
    if (!window.confirm(tr("Cancel your registration for “{{title}}”?", { title: tr(item.event.title) }))) return;
    const result = cancelRegistration(item.registration.id);
    notify(result.message, result.success ? "success" : "error");
  }

  return <ModuleLayout title={"My Registrations"} subtitle="Track the events you have joined and manage your upcoming registrations." links={studentLinks}>
    <section className="student-registration-stats" aria-label={tr("Registration statistics")}>
      <StudentStatsCard label="Confirmed registrations" value={confirmedCount} detail="Your active confirmed places" icon={<BadgeCheck size={18} />} tone="blue" />
      <StudentStatsCard label="Upcoming events" value={upcomingCount} detail="Confirmed and still ahead" icon={<CalendarDays size={18} />} tone="cyan" />
      <StudentStatsCard label="Completed events" value={completedCount} detail="Confirmed events that ended" icon={<CalendarCheck2 size={18} />} tone="purple" />
      <StudentStatsCard label="Cancelled registrations" value={cancelledCount} detail="Kept in your history" icon={<XCircle size={18} />} tone="amber" />
    </section>

    <section className="student-registrations-panel">
      <div className="student-registrations-panel__heading"><div><h2>{tr("Your registrations")}</h2><p>{tr(filtered.length === 1 ? "{{count}} record" : "{{count}} records", { count: filtered.length })}</p></div></div>
      <div className="student-registration-tabs" role="tablist" aria-label={tr("Filter registrations")}>{tabs.map((tab) => <button key={tab.id} type="button" role="tab" aria-selected={filter === tab.id} className={filter === tab.id ? "is-active" : ""} onClick={() => setFilter(tab.id)}>{tr(tab.label)}<span>{tab.id === "all" ? mine.length : tab.id === "upcoming" ? upcomingCount : tab.id === "completed" ? completedCount : cancelledCount}</span></button>)}</div>
      {filtered.length ? <div className="student-registrations-list">{filtered.map(({ event, registration }) => {
        const canCancel = registration.status === "Confirmed" && event.status !== "Cancelled" && !eventHasEnded(event);
        return <article className="student-registration-card" key={registration.id}>
          <Link className="student-registration-card__image" to={`/student/events/${event.id}`} aria-label={tr("View {{title}}", { title: tr(event.title) })}>
            {event.coverImage ? <img src={event.coverImage} alt={tr("{{title}} cover", { title: tr(event.title) })} /> : <span>{tr(event.eventName).slice(0, 1)}</span>}
          </Link>
          <div className="student-registration-card__body">
            <div className="student-registration-card__top"><span>{tr(event.category)}</span><StatusBadge status={registration.status} /></div>
            <h3><Link to={`/student/events/${event.id}`}>{tr(event.title)}</Link></h3>
            <div className="student-registration-card__meta"><span><CalendarDays size={15} />{formatDate(event.date)}</span><span><Clock3 size={15} />{event.startTime}–{event.endTime}</span><span><MapPin size={15} />{event.eventType === "Online" ? tr("Online event") : tr(event.location || "Location to be announced")}</span></div>
            <p className="student-registration-card__registered">{tr("Registered")}{" "}{formatDateTime(registration.registeredAt)}</p>
            <div className="student-registration-card__actions"><Link className="button button--secondary" to={`/student/events/${event.id}`}>{tr("View details")}</Link>{canCancel && <Button type="button" variant="danger" onClick={() => cancel({ event, registration })}>{tr("Cancel registration")}</Button>}</div>
          </div>
        </article>;
      })}</div> : <EmptyState title={mine.length ? "No registrations in this filter" : "No registrations yet"} description={mine.length ? "Choose another filter to see your registrations." : "Explore published campus events and register for one to see it here."} action={!mine.length ? <Link className="button button--primary" to="/student/events">{tr("Browse events")}</Link> : undefined} />}
    </section>
  </ModuleLayout>;
}
