// Page by Mahmoud Mohamed
import { tr } from "../../../i18n";
import { ArrowRight, CalendarCheck2, CalendarDays, CheckCircle2, Compass, Settings2, UserRound, XCircle } from "lucide-react";
import { Link } from "react-router-dom";
import EmptyState from "../../../components/ui/EmptyState";
import ModuleLayout from "../../../components/ModuleLayout";
import { useCampusHub } from "../../../context/CampusHubContext";
import { getStudentRegistrations, isStudentRegistered, type RegistrationWithEvent } from "../../../services/registrationService";
import type { CampusEvent } from "../../../types/event.types";
import { confirmedRegistrationCount, eventHasEnded } from "../../../utils/studentUtils";
import { formatDate } from "../../../utils/dateUtils";
import RecommendedEventCard from "../components/RecommendedEventCard";
import StudentStatsCard from "../components/StudentStatsCard";
import UpcomingEventCard from "../components/UpcomingEventCard";
import { studentLinks } from "../studentLinks";

type StudentEventRegistration = RegistrationWithEvent;

function eventTime(event: CampusEvent) {
  return new Date(`${event.date}T${event.startTime || "00:00"}`).getTime();
}

export default function StudentDashboard() {
  const { events, registrations: registrationRecords, currentUser, studentProfile } = useCampusHub();
  const now = new Date();
  const registrations: StudentEventRegistration[] = getStudentRegistrations(events, registrationRecords, currentUser);
  const activeRegistrations = registrations.filter(({ registration }) => registration.status !== "Cancelled");
  const upcoming = activeRegistrations
    .filter(({ event, registration }) => registration.status === "Confirmed" && event.status === "Published" && !eventHasEnded(event, now))
    .sort((a, b) => eventTime(a.event) - eventTime(b.event));
  const completed = activeRegistrations.filter(({ event }) => eventHasEnded(event, now)).length;
  const cancelled = registrations.filter(({ registration }) => registration.status === "Cancelled").length;
  const recommended = events.filter((event) => event.status === "Published"
    && event.registrationAvailable
    && !eventHasEnded(event, now)
    && !isStudentRegistered(registrationRecords, event.id, currentUser)
    && confirmedRegistrationCount(event) < event.capacity)
    .sort((a, b) => eventTime(a) - eventTime(b))
    .slice(0, 3);
  const firstName = studentProfile.name.trim().split(/\s+/)[0] || "Student";

  return <ModuleLayout title={"Student Dashboard"} subtitle="Your campus events, registrations, and upcoming plans in one place." links={studentLinks}>
    <section className="student-welcome">
      <div className="student-welcome__copy"><span className="student-welcome__eyebrow">{tr("Student workspace")}</span><h2>{tr("Welcome back,")}{" "}{firstName}</h2><p>{tr("Keep an eye on what is coming up and find your next campus experience.")}</p><Link className="button student-welcome__button" to="/student/events"><Compass size={16} />{tr("Explore events")}</Link></div>
      <Link className="student-avatar" to="/student/profile" aria-label={tr("Open student profile")}>{studentProfile.image ? <img src={studentProfile.image} alt="" /> : <span>{firstName.slice(0, 1).toUpperCase()}</span>}<span className="student-avatar__edit"><UserRound size={14} /></span></Link>
    </section>

    <section className="student-stats-grid" aria-label={tr("Registration statistics")}>
      <StudentStatsCard label="Registered events" value={activeRegistrations.length} detail="Active registrations" icon={<CalendarCheck2 size={18} />} tone="blue" />
      <StudentStatsCard label="Upcoming events" value={upcoming.length} detail="Confirmed and coming up" icon={<CalendarDays size={18} />} tone="cyan" />
      <StudentStatsCard label="Completed events" value={completed} detail="Events that have ended" icon={<CheckCircle2 size={18} />} tone="purple" />
      <StudentStatsCard label="Cancelled registrations" value={cancelled} detail="Cancelled by you" icon={<XCircle size={18} />} tone="amber" />
    </section>

    <section className="student-section">
      <div className="student-section__heading"><div><h2>{tr("Upcoming events")}</h2><p>{tr("Your next confirmed registrations.")}</p></div><Link className="text-link" to="/student/registrations">{tr("All registrations")}{" "}<ArrowRight size={15} /></Link></div>
      {upcoming.length ? <div className="student-event-grid">{upcoming.slice(0, 3).map(({ event, registration }) => <UpcomingEventCard key={registration.id} event={event} registration={registration} />)}</div> : <EmptyState title={"Nothing on your schedule yet"} description="Browse campus events and register for something that interests you." action={<Link className="button button--primary" to="/student/events">{tr("Browse events")}</Link>} />}
    </section>

    <div className="student-dashboard-columns">
      <section className="student-section student-section--contained">
        <div className="student-section__heading"><div><h2>{tr("Upcoming schedule")}</h2><p>{tr("Your next campus dates, in order.")}</p></div></div>
        {upcoming.length ? <ol className="student-schedule">{upcoming.slice(0, 5).map(({ event, registration }) => <li key={registration.id}><span className="student-schedule__date"><strong>{formatDate(event.date, { day: "2-digit" })}</strong><span>{formatDate(event.date, { month: "short" })}</span></span><div className="student-schedule__details"><Link to={`/events/${event.id}`}>{tr(event.title)}</Link><span>{formatDate(event.date)} · {event.startTime} · {tr(event.eventType === "Online" ? "Online" : event.location || "Location TBA")}</span></div></li>)}</ol> : <p className="student-muted-note">{tr("New confirmed registrations will appear here.")}</p>}
      </section>
      <aside className="student-quick-actions">
        <div className="student-section__heading"><div><h2>{tr("Quick actions")}</h2><p>{tr("Jump back into your workspace.")}</p></div><Settings2 size={18} /></div>
        <Link to="/student/events"><span className="student-quick-actions__icon student-quick-actions__icon--blue"><Compass size={17} /></span><span><strong>{tr("Browse events")}</strong><small>{tr("Find something new")}</small></span><ArrowRight size={16} /></Link>
        <Link to="/student/registrations"><span className="student-quick-actions__icon student-quick-actions__icon--cyan"><CalendarCheck2 size={17} /></span><span><strong>{tr("My registrations")}</strong><small>{tr("Review your event plans")}</small></span><ArrowRight size={16} /></Link>
        <Link to="/student/profile"><span className="student-quick-actions__icon student-quick-actions__icon--purple"><UserRound size={17} /></span><span><strong>{tr("Student profile")}</strong><small>{tr("Update your details")}</small></span><ArrowRight size={16} /></Link>
      </aside>
    </div>

    <section className="student-section">
      <div className="student-section__heading"><div><h2>{tr("Recommended for you")}</h2><p>{tr("Published events with space available that you have not joined.")}</p></div><Link className="text-link" to="/student/events">{tr("Explore all")}{" "}<ArrowRight size={15} /></Link></div>
      {recommended.length ? <div className="student-recommended-grid">{recommended.map((event) => <RecommendedEventCard key={event.id} event={event} />)}</div> : <EmptyState title={"You are all caught up"} description="New events with available seats will appear here." />}
    </section>
    <p className="student-demo-note">{tr("Dashboard activity is based on the shared CampusHub demo data in this browser.")}</p>
  </ModuleLayout>;
}
