import { tr } from "../i18n";
import { useMemo } from "react";
import { ArrowRight, CalendarDays, CalendarPlus, CheckCircle2, Clock3, Users } from "lucide-react";
import { Link } from "react-router-dom";
import ModuleLayout from "../components/ModuleLayout";
import StatusBadge from "../components/ui/StatusBadge";
import { DEMO_ORGANIZER_ID, useCampusHub } from "../context/CampusHubContext";
import { formatDate, localDateString } from "../utils/dateUtils";

export const organizerLinks = [
  { to: "/organizer/dashboard", label: "Dashboard", end: true },
  { to: "/organizer/events", label: "My events", end: true },
  { to: "/organizer/events/create", label: "Create event", end: true },
  { to: "/organizer/profile", label: "Profile", end: true },
  { to: "/settings", label: "Settings", end: true },
];

export const confirmedCount = (event: { registrations: { status: string }[] }) => event.registrations.filter((item) => item.status === "Confirmed").length;

export default function Organizer() {
  const { events, organizerProfile } = useCampusHub();
  const mine = useMemo(() => events.filter((event) => event.organizerId === DEMO_ORGANIZER_ID), [events]);
  const upcoming = mine.filter((event) => event.status === "Published" && event.date >= localDateString()).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);
  const stats = [
    { label: tr("Total events"), value: mine.length, icon: <CalendarDays size={18} />, tone: "blue" },
    { label: tr("Published"), value: mine.filter((event) => event.status === "Published").length, icon: <CheckCircle2 size={18} />, tone: "green" },
    { label: tr("Drafts"), value: mine.filter((event) => event.status === "Draft").length, icon: <Clock3 size={18} />, tone: "purple" },
    { label: tr("Confirmed registrations"), value: mine.reduce((sum, event) => sum + confirmedCount(event), 0), icon: <Users size={18} />, tone: "cyan" },
  ];
  const recent = mine.flatMap((event) => event.registrations.filter((item) => item.status === "Confirmed").map((item) => ({ ...item, eventTitle: event.title, eventId: event.id }))).sort((a, b) => b.registeredAt.localeCompare(a.registeredAt)).slice(0, 4);

  return <ModuleLayout title={"Organizer Dashboard"} subtitle="Manage your campus events and track student engagement." links={organizerLinks}>
    <section className="organizer-welcome"><div className="organizer-welcome__copy"><span className="organizer-welcome__eyebrow">{tr("Your workspace")}</span><h2>{tr("Welcome back,")}{" "}{tr(organizerProfile.name)}</h2><p>{tr("Here’s what’s happening with your events. Keep your campus community in the loop.")}</p><Link className="button button--primary" to="/organizer/events/create"><CalendarPlus size={17} />{tr("Create event")}</Link></div><div className="organizer-avatar" aria-label={tr("Organizer profile image")}>{organizerProfile.image ? <img src={organizerProfile.image} alt="" /> : <span>{organizerProfile.name.slice(0, 1).toUpperCase()}</span>}</div></section>
    <section className="organizer-dashboard-stats" aria-label={tr("Event statistics")}>{stats.map((item) => <article className="organizer-dashboard-stat" key={item.label}><span className={`organizer-dashboard-stat__icon organizer-dashboard-stat__icon--${item.tone}`}>{item.icon}</span><span className="organizer-dashboard-stat__value">{item.value}</span><span className="organizer-dashboard-stat__label">{item.label}</span></article>)}</section>
    <section className="organizer-section"><div className="organizer-section__heading"><div><h2>{tr("Upcoming events")}</h2><p>{tr("Your next published campus events.")}</p></div><Link to="/organizer/events" className="text-link">{tr("View all events")}{" "}<ArrowRight size={15} /></Link></div>
      {upcoming.length ? <div className="organizer-upcoming-grid">{upcoming.map((event) => { const seats = Math.max(0, event.capacity - confirmedCount(event)); return <article className="organizer-upcoming-card" key={event.id}><Link className="organizer-upcoming-card__image" to={`/events/${event.id}`}>{event.coverImage ? <img src={event.coverImage} alt="" /> : <span>{tr(event.eventName).slice(0, 1)}</span>}</Link><div className="organizer-upcoming-card__body"><div className="organizer-upcoming-card__top"><span className="organizer-upcoming-card__category">{tr(event.category)}</span><StatusBadge status={event.status} /></div><h3><Link to={`/events/${event.id}`}>{tr(event.title)}</Link></h3><p className="organizer-upcoming-card__meta"><CalendarDays size={15} />{formatDate(event.date)} · {event.startTime}</p><p className="organizer-upcoming-card__meta"><span className="organizer-online-dot" />{event.eventType === "Online" ? tr("Online event") : tr(event.location || "Location to be announced")}</p><div className="organizer-upcoming-card__footer"><span><Users size={15} />{confirmedCount(event)} {" "}{tr("registered")}</span><span>{seats} {" "}{tr("seats left")}</span></div></div></article>; })}</div> : <div className="organizer-inline-empty"><p>{tr("No upcoming published events yet.")}</p><Link className="text-link" to="/organizer/events">{tr("Review your events")}</Link></div>}
    </section>
    <section className="organizer-bottom-grid"><div className="organizer-panel"><div className="organizer-section__heading"><div><h2>{tr("Recent activity")}</h2><p>{tr("Latest confirmed registrations for your events.")}</p></div></div>{recent.length ? <ul className="organizer-activity-list">{recent.map((item) => <li key={item.id}><span className="organizer-activity-list__mark"><Users size={15} /></span><div><p><strong>{item.studentName}</strong> {" "}{tr("registered for")}{" "}<Link to={`/events/${item.eventId}`}>{tr(item.eventTitle)}</Link></p><time dateTime={item.registeredAt}>{formatDate(item.registeredAt)}</time></div></li>)}</ul> : <p className="organizer-panel__empty">{tr("New confirmed registrations will appear here.")}</p>}</div><aside className="organizer-news"><span className="organizer-news__icon"><CalendarDays size={19} /></span><p className="organizer-news__eyebrow">{tr("Campus spotlight")}</p><h2>{tr("Make room for new ideas.")}</h2><p>{tr("Workshops, community meetups, and student showcases are great ways to bring people together this semester.")}</p><Link to="/organizer/events/create" className="text-link">{tr("Plan an event")}{" "}<ArrowRight size={15} /></Link><div className="organizer-news__tags"><span>{tr("Workshops")}</span><span>{tr("Community")}</span><span>{tr("Student life")}</span></div></aside></section>
  </ModuleLayout>;
}
