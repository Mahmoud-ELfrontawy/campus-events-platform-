import { tr } from "../i18n";
import { useMemo, useState } from "react";
import { CalendarPlus, Eye, Pencil, Search, Users, XCircle } from "lucide-react";
import { Link } from "react-router-dom";
import EmptyState from "../components/ui/EmptyState";
import ModuleLayout from "../components/ModuleLayout";
import StatusBadge from "../components/ui/StatusBadge";
import { DEMO_ORGANIZER_ID, useCampusHub } from "../context/CampusHubContext";
import { EVENT_CATEGORIES } from "../types/event.types";
import { formatDate } from "../utils/dateUtils";
import { confirmedCount, organizerLinks } from "./Organizer";

export default function OrganizerMyEvents() {
  const { events, setEventStatus, notify } = useCampusHub();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [type, setType] = useState("");
  const [sort, setSort] = useState("ascending");
  const mine = useMemo(() => events.filter((event) => event.organizerId === DEMO_ORGANIZER_ID), [events]);
  const filtered = useMemo(() => mine.filter((event) => event.title.toLowerCase().includes(query.trim().toLowerCase()) && (!category || event.category === category) && (!status || event.status === status) && (!type || event.eventType === type)).sort((a, b) => sort === "ascending" ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)), [mine, query, category, status, type, sort]);
  const registrations = mine.reduce((sum, event) => sum + confirmedCount(event), 0);
  const stats = [{ label: tr("Total events"), value: mine.length }, { label: tr("Published"), value: mine.filter((item) => item.status === "Published").length }, { label: tr("Drafts"), value: mine.filter((item) => item.status === "Draft").length }, { label: tr("Cancelled"), value: mine.filter((item) => item.status === "Cancelled").length }, { label: tr("Confirmed registrations"), value: registrations }];
  const clear = () => { setQuery(""); setCategory(""); setStatus(""); setType(""); setSort("ascending"); };
  const cancel = (id: string, title: string) => {
    if (!window.confirm(tr("Cancel {{title}}? The event and its registrations will remain in CampusHub.", { title: tr(title) }))) return;
    const result = setEventStatus(id, "Cancelled");
    notify(result.message, result.success ? "success" : "error");
  };

  return <ModuleLayout title={"My Events"} subtitle="View and manage the events you have created." links={organizerLinks}>
    <div className="organizer-dashboard-stats organizer-dashboard-stats--compact">{stats.map((item) => <div className="organizer-dashboard-stat" key={item.label}><span className="organizer-dashboard-stat__value">{item.value}</span><span className="organizer-dashboard-stat__label">{item.label}</span></div>)}</div>
    <section className="organizer-events-panel"><div className="organizer-events-heading"><div><h2>{tr("Your event listings")}</h2><p>{filtered.length} {" "}{tr("of")}{" "}{mine.length} {" "}{tr("events")}</p></div><Link to="/organizer/events/create" className="button button--primary"><CalendarPlus size={17} />{tr("Create event")}</Link></div>
      <div className="organizer-filter-grid"><label className="organizer-filter-search"><span className="sr-only">{tr("Search event title")}</span><Search size={17} /><input className="field__control" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={tr("Search event title")} /></label><label className="sr-only" htmlFor="event-category">{tr("Category")}</label><select id="event-category" className="field__control" value={category} onChange={(e) => setCategory(e.target.value)}><option value="">{tr("All categories")}</option>{EVENT_CATEGORIES.map((item) => <option key={item} value={item}>{tr(item)}</option>)}</select><label className="sr-only" htmlFor="event-status">{tr("Status")}</label><select id="event-status" className="field__control" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">{tr("All statuses")}</option>{["Published", "Draft", "Cancelled", "Completed"].map((item) => <option key={item} value={item}>{tr(item)}</option>)}</select><label className="sr-only" htmlFor="event-type">{tr("Event type")}</label><select id="event-type" className="field__control" value={type} onChange={(e) => setType(e.target.value)}><option value="">{tr("All types")}</option><option>{tr("Offline")}</option><option>{tr("Online")}</option></select><label className="sr-only" htmlFor="event-sort">{tr("Sort by date")}</label><select id="event-sort" className="field__control" value={sort} onChange={(e) => setSort(e.target.value)}><option value="ascending">{tr("Date: soonest")}</option><option value="descending">{tr("Date: latest")}</option></select><button className="button button--ghost organizer-clear" type="button" onClick={clear}>{tr("Clear filters")}</button></div>
      {filtered.length ? <div className="organizer-table-wrap"><table className="organizer-events-table"><thead><tr><th>{tr("Event")}</th><th>{tr("Date")}</th><th>{tr("Type")}</th><th>{tr("Registrations")}</th><th>{tr("Seats left")}</th><th>{tr("Status")}</th><th><span className="sr-only">{tr("Actions")}</span></th></tr></thead><tbody>{filtered.map((event) => { const count = confirmedCount(event); const seats = Math.max(0, event.capacity - count); return <tr key={event.id}><td><div className="organizer-table-event"><div className="organizer-table-event__image">{event.coverImage ? <img src={event.coverImage} alt="" /> : <span>{tr(event.eventName).slice(0, 1)}</span>}</div><div><Link className="organizer-table-event__title" to={`/events/${event.id}`}>{tr(event.title)}</Link><span className="organizer-table-event__category">{tr(event.category)}</span></div></div></td><td>{formatDate(event.date)}<span className="organizer-table-subline">{event.startTime}</span></td><td>{tr(event.eventType)}</td><td>{count} / {event.capacity}</td><td>{seats}</td><td><StatusBadge status={event.status} /></td><td><div className="organizer-row-actions"><Link aria-label={tr("View {{title}}", { title: tr(event.title) })} title={tr("View details")} to={`/events/${event.id}`}><Eye size={16} /></Link>{event.status !== "Cancelled" && event.status !== "Completed" && <Link aria-label={tr("Edit {{title}}", { title: tr(event.title) })} title={tr("Edit event")} to={`/organizer/events/${event.id}/edit`}><Pencil size={16} /></Link>}<Link aria-label={tr("View attendees for {{title}}", { title: tr(event.title) })} title={tr("View attendees")} to={`/organizer/events/${event.id}/attendees`}><Users size={16} /></Link>{event.status !== "Cancelled" && event.status !== "Completed" && <button type="button" aria-label={tr("Cancel {{title}}", { title: tr(event.title) })} title={tr("Cancel event")} onClick={() => cancel(event.id, event.title)}><XCircle size={16} /></button>}</div></td></tr>; })}</tbody></table></div> : <EmptyState title={mine.length ? "No matching events" : "No events yet"} description={mine.length ? "Try changing your search or filters." : "Create your first event to start building your campus calendar."} action={mine.length ? undefined : <Link to="/organizer/events/create" className="button button--primary"><CalendarPlus size={16} />{tr("Create event")}</Link>} />}
    </section>
  </ModuleLayout>;
}
