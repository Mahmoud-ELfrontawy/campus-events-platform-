// Page by Mahmoud Mohamed
import { tr } from "../../../i18n";
import { useMemo, useState, type ReactNode } from "react";
import { CalendarDays, CheckCircle2, CircleDashed, Search, Users, X, XCircle } from "lucide-react";
import { Link } from "react-router-dom";
import Button from "../../../components/ui/Button";
import EmptyState from "../../../components/ui/EmptyState";
import ModuleLayout from "../../../components/ModuleLayout";
import StatusBadge from "../../../components/ui/StatusBadge";
import { useCampusHub } from "../../../context/CampusHubContext";
import AdminStatsGrid from "../components/AdminStatsGrid";
import EventModerationDialog from "../components/EventModerationDialog";
import type { CampusEventWithRegistrations, EventStatus, EventType } from "../../../types/event.types";
import { EVENT_CATEGORIES } from "../../../types/event.types";
import { formatDate, localDateString } from "../../../utils/dateUtils";
import { confirmedRegistrationCount } from "../../../utils/studentUtils";
import { adminLinks } from "../adminLinks";

type EventSort = "newest" | "oldest" | "registrations" | "upcoming";
type ModerationTarget = { event: CampusEventWithRegistrations; status: EventStatus } | null;

const statusFilters = ["Draft", "Published", "Cancelled", "Completed"] as const;

export default function AdminEvents() {
  const { events, registrations, setEventStatus, notify } = useCampusHub();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [eventType, setEventType] = useState<"all" | EventType>("all");
  const [organizer, setOrganizer] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [sort, setSort] = useState<EventSort>("newest");
  const [moderationTarget, setModerationTarget] = useState<ModerationTarget>(null);

  const categories = useMemo(() => [...new Set([...EVENT_CATEGORIES, ...events.map((event) => event.category).filter(Boolean)])].sort((a, b) => a.localeCompare(b)), [events]);
  const organizers = useMemo(() => [...new Set(events.map((event) => event.organizerName).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [events]);
  const filteredEvents = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = events.filter((event) => {
      const searchText = `${event.title} ${event.eventName} ${event.id} ${event.category} ${event.organizerName}`.toLowerCase();
      return (!normalizedQuery || searchText.includes(normalizedQuery))
        && (status === "all" || event.status === status)
        && (category === "all" || event.category === category)
        && (eventType === "all" || event.eventType === eventType)
        && (organizer === "all" || event.organizerName === organizer)
        && (!fromDate || event.date >= fromDate)
        && (!toDate || event.date <= toDate);
    });
    const count = (event: CampusEventWithRegistrations) => confirmedRegistrationCount(event);
    return filtered.sort((a, b) => {
      if (sort === "oldest") return a.createdAt.localeCompare(b.createdAt);
      if (sort === "registrations") return count(b) - count(a) || a.date.localeCompare(b.date);
      if (sort === "upcoming") {
        const today = localDateString();
        return Number(a.date < today) - Number(b.date < today) || a.date.localeCompare(b.date);
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [events, query, status, category, eventType, organizer, fromDate, toDate, sort]);

  const stats = [
    { label: "Total events", value: events.length, icon: <CalendarDays size={17} />, tone: "blue" as const },
    { label: "Published", value: events.filter((event) => event.status === "Published").length, icon: <CheckCircle2 size={17} />, tone: "green" as const },
    { label: "Draft", value: events.filter((event) => event.status === "Draft").length, icon: <CircleDashed size={17} />, tone: "amber" as const },
    { label: "Cancelled", value: events.filter((event) => event.status === "Cancelled").length, icon: <XCircle size={17} />, tone: "red" as const },
    { label: "Completed", value: events.filter((event) => event.status === "Completed").length, icon: <CheckCircle2 size={17} />, tone: "purple" as const },
    { label: "Confirmed registrations", value: registrations.filter((registration) => registration.status === "Confirmed").length, icon: <Users size={17} />, tone: "cyan" as const },
  ];

  function clearFilters() {
    setQuery(""); setStatus("all"); setCategory("all"); setEventType("all"); setOrganizer("all"); setFromDate(""); setToDate(""); setSort("newest");
  }

  function moderate() {
    if (!moderationTarget) return;
    const result = setEventStatus(moderationTarget.event.id, moderationTarget.status);
    notify(result.message, result.success ? "success" : "error");
    setModerationTarget(null);
  }

  return <ModuleLayout title={"Events Management"} subtitle="Monitor, review and moderate all campus events." links={adminLinks}>
    <section className="admin-dashboard-section" aria-labelledby="admin-events-stats-title">
      <div className="admin-dashboard-section-heading"><div><p className="workspace-kicker">{tr("Shared event records")}</p><h2 id="admin-events-stats-title">{tr("Event statistics")}</h2></div></div>
      <AdminStatsGrid items={stats} className="admin-event-stats" />
    </section>

    <section className="admin-event-panel" aria-labelledby="admin-events-list-title">
      <div className="admin-event-panel__heading"><div><h2 id="admin-events-list-title">{tr("Campus events")}</h2><p>{tr("Showing {{shown}} of {{total}} events", { shown: filteredEvents.length, total: events.length })}</p></div><span className="admin-event-panel__total"><CalendarDays size={16} />{events.length} {tr("total")}</span></div>
      <div className="admin-events-filters">
        <label className="admin-event-search"><span className="sr-only">{tr("Search events")}</span><Search size={17} /><input className="field__control" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={tr("Search title, organizer, ID, or category")} /></label>
        <Filter label="Event status" value={status} onChange={setStatus}><option value="all">{tr("All statuses")}</option>{statusFilters.map((value) => <option key={value} value={value}>{tr(value)}</option>)}</Filter>
        <Filter label="Category" value={category} onChange={setCategory}><option value="all">{tr("All categories")}</option>{categories.map((value) => <option key={value} value={value}>{tr(value)}</option>)}</Filter>
        <Filter label="Event type" value={eventType} onChange={(value) => setEventType(value as "all" | EventType)}><option value="all">{tr("All event types")}</option><option value="Offline">{tr("Offline")}</option><option value="Online">{tr("Online")}</option></Filter>
        <Filter label="Organizer" value={organizer} onChange={setOrganizer}><option value="all">{tr("All organizers")}</option>{organizers.map((value) => <option key={value} value={value}>{tr(value)}</option>)}</Filter>
        <label className="admin-event-date-filter"><span>{tr("From date")}</span><input aria-label={tr("Date from")} type="date" className="field__control" value={fromDate} onChange={(event) => setFromDate(event.target.value)} /></label>
        <label className="admin-event-date-filter"><span>{tr("To date")}</span><input aria-label={tr("Date to")} type="date" className="field__control" value={toDate} onChange={(event) => setToDate(event.target.value)} /></label>
        <Filter label="Sort events" value={sort} onChange={(value) => setSort(value as EventSort)}><option value="newest">{tr("Newest first")}</option><option value="oldest">{tr("Oldest first")}</option><option value="registrations">{tr("Most registrations")}</option><option value="upcoming">{tr("Upcoming events")}</option></Filter>
        <Button className="admin-events-clear" variant="ghost" onClick={clearFilters} icon={<X size={15} />}>{tr("Clear filters")}</Button>
      </div>

      {filteredEvents.length ? <div className="admin-event-table-wrap"><table className="admin-event-table admin-event-table--full">
        <thead><tr><th>{tr("Event")}</th><th>{tr("Organizer")}</th><th>{tr("Category")}</th><th>{tr("Date")}</th><th>{tr("Type")}</th><th>{tr("Registrations")}</th><th>{tr("Capacity")}</th><th>{tr("Views")}</th><th>{tr("Organizer edits")}</th><th>{tr("Status")}</th><th>{tr("Actions")}</th></tr></thead>
        <tbody>{filteredEvents.map((event) => {
          const confirmed = confirmedRegistrationCount(event);
          const nextStatus = nextModerationStatus(event.status);
          const image = event.logo || event.coverImage;
          return <tr key={event.id}>
            <td><div className="admin-event-row__event"><span className="admin-event-row__image">{image ? <img src={image} alt="" /> : <CalendarDays size={16} />}</span><span><Link className="admin-event-table__title" to={`/admin/events/${event.id}`}>{tr(event.title)}</Link><small>{event.id}</small></span></div></td>
            <td>{tr(event.organizerName)}</td><td>{tr(event.category)}</td><td>{formatDate(event.date)}</td><td>{tr(event.eventType)}</td>
            <td><span className="admin-event-table__count"><Users size={14} />{confirmed}</span></td>
            <td>{confirmed.toLocaleString()} / {event.capacity.toLocaleString()}</td><td>{tr("Not tracked")}</td><td>{tr("Not tracked")}</td><td><StatusBadge status={event.status} /></td>
            <td><div className="admin-event-row__actions"><Link className="admin-event-table__action" to={`/admin/events/${event.id}`}>{tr("Review")}</Link>{nextStatus && <button className="admin-event-table__moderate" type="button" onClick={() => setModerationTarget({ event, status: nextStatus })}>{tr(moderationLabel(nextStatus))}</button>}</div></td>
          </tr>;
        })}</tbody>
      </table></div> : <div className="admin-event-empty"><EmptyState title={"No events match these filters"} description="Try changing your search or filters." action={<Button variant="secondary" onClick={clearFilters}>{tr("Clear filters")}</Button>} /></div>}
    </section>
    {moderationTarget && <EventModerationDialog event={moderationTarget.event} status={moderationTarget.status} onCancel={() => setModerationTarget(null)} onConfirm={moderate} />}
  </ModuleLayout>;
}

function Filter({ label, value, onChange, children }: { label: string; value: string; onChange: (value: string) => void; children: ReactNode }) {
  const id = `admin-filter-${label.toLowerCase().replaceAll(" ", "-")}`;
  return <label className="admin-event-filter" htmlFor={id}><span>{tr(label)}</span><select id={id} className="field__control" value={value} onChange={(event) => onChange(event.target.value)}>{children}</select></label>;
}

function nextModerationStatus(status: EventStatus): EventStatus | null {
  if (status === "Draft") return "Published";
  if (status === "Published") return "Cancelled";
  if (status === "Cancelled") return "Draft";
  return null;
}

function moderationLabel(status: EventStatus) {
  if (status === "Published") return "Publish";
  if (status === "Cancelled") return "Cancel";
  return "Restore";
}

