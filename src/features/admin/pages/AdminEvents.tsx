// Page by Mahmoud Mohamed
import { tr } from "../../../i18n";
import { useMemo, useState } from "react";
import { CalendarDays, Search, Users } from "lucide-react";
import { Link } from "react-router-dom";
import EmptyState from "../../../components/ui/EmptyState";
import ModuleLayout from "../../../components/ModuleLayout";
import StatusBadge from "../../../components/ui/StatusBadge";
import { useCampusHub } from "../../../context/CampusHubContext";
import { formatDate } from "../../../utils/dateUtils";
import { confirmedRegistrationCount } from "../../../utils/studentUtils";
import { adminLinks } from "../adminLinks";

export default function AdminEvents() {
  const { events } = useCampusHub();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All statuses");
  const filteredEvents = useMemo(() => events.filter((event) => {
    const searchText = `${event.title} ${event.eventName} ${event.category} ${event.organizerName}`.toLowerCase();
    return searchText.includes(query.trim().toLowerCase()) && (status === "All statuses" || event.status === status);
  }).sort((a, b) => a.date.localeCompare(b.date)), [events, query, status]);

  return <ModuleLayout title={"Events Management"} subtitle="Review campus events and their confirmed registration totals." links={adminLinks}>
    <section className="admin-event-panel">
      <div className="admin-event-panel__heading"><div><h2>{tr("Campus events")}</h2><p>{tr("{{count}} events shown", { count: filteredEvents.length })}</p></div><span className="admin-event-panel__total"><CalendarDays size={16} />{events.length} {" "}{tr("total")}</span></div>
      <div className="admin-event-toolbar">
        <label className="admin-event-search"><span className="sr-only">{tr("Search events")}</span><Search size={17} /><input className="field__control" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={tr("Search by event or organizer")} /></label>
        <label className="sr-only" htmlFor="admin-event-status">{tr("Filter by event status")}</label><select id="admin-event-status" className="field__control" value={status} onChange={(event) => setStatus(event.target.value)}><option value="All statuses">{tr("All statuses")}</option><option value="Draft">{tr("Draft")}</option><option value="Published">{tr("Published")}</option><option value="Cancelled">{tr("Cancelled")}</option><option value="Completed">{tr("Completed")}</option></select>
      </div>
      {filteredEvents.length ? <div className="admin-event-table-wrap"><table className="admin-event-table">
        <thead><tr><th>{tr("Event")}</th><th>{tr("Organizer")}</th><th>{tr("Date")}</th><th>{tr("Status")}</th><th>{tr("Confirmed")}</th><th>{tr("Seats left")}</th><th>{tr("Details")}</th></tr></thead>
        <tbody>{filteredEvents.map((event) => {
          const confirmed = confirmedRegistrationCount(event);
          return <tr key={event.id}>
            <td><span className="admin-event-table__title">{tr(event.title)}</span><span className="admin-event-table__meta">{tr(event.category)}</span></td>
            <td>{tr(event.organizerName)}</td>
            <td>{formatDate(event.date)}</td>
            <td><StatusBadge status={event.status} /></td>
            <td><span className="admin-event-table__count"><Users size={14} />{confirmed}</span></td>
            <td>{Math.max(0, event.capacity - confirmed)}</td>
            <td><Link className="admin-event-table__action" to={`/events/${event.id}`}>{tr("View event")}</Link></td>
          </tr>;
        })}</tbody>
      </table></div> : <EmptyState title={"No events found"} description="Try another search or status filter." />}
    </section>
  </ModuleLayout>;
}
