// Page by Mahmoud Mohamed
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowLeft, ArrowUp, Download, Search, Users, X } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import EmptyState from "../../../components/ui/EmptyState";
import ModuleLayout from "../../../components/ModuleLayout";
import StatusBadge from "../../../components/ui/StatusBadge";
import { DEMO_ORGANIZER_ID, useCampusHub } from "../../../context/CampusHubContext";
import { formatDate, formatDateTime } from "../../../utils/dateUtils";

const links = [
  { to: "/organizer", label: "My events", end: true },
  { to: "/organizer/events/create", label: "Create event", end: true },
];
const pageSize = 8;

export default function EventAttendees() {
  const { eventId } = useParams<{ eventId: string }>();
  const { events } = useCampusHub();
  const event = events.find((item) => item.id === eventId);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [sortOldest, setSortOldest] = useState(false);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const filtered = useMemo(() => {
    if (!event) return [];
    return event.registrations.filter((item) => {
      const matchesSearch = `${item.studentName} ${item.email} ${item.studentId}`.toLowerCase().includes(search.toLowerCase());
      return matchesSearch && (status === "All statuses" || item.status === status);
    }).sort((a, b) => sortOldest ? a.registeredAt.localeCompare(b.registeredAt) : b.registeredAt.localeCompare(a.registeredAt));
  }, [event, search, status, sortOldest]);

  useEffect(() => {
    if (!selected) return;
    closeButtonRef.current?.focus();
    const handleEscape = (keyboardEvent: KeyboardEvent) => {
      if (keyboardEvent.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [selected]);

  if (!event || event.organizerId !== DEMO_ORGANIZER_ID) {
    return <ModuleLayout title="Event Attendees" subtitle="View and manage students registered for this event." links={links}><EmptyState title="Event unavailable" description="This event does not exist or is not owned by the demo organizer." action={<Link className="text-link" to="/organizer">Return to my events</Link>} /></ModuleLayout>;
  }
  const ownedEvent = event;
  const activeCount = event.registrations.filter((item) => item.status !== "Cancelled").length;
  const maxPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const rows = filtered.slice((page - 1) * pageSize, page * pageSize);
  const selectedAttendee = event.registrations.find((item) => item.id === selected);

  function exportCsv() {
    const csvValue = (value: string) => {
      const safeValue = /^[=+@-]/.test(value) ? `'${value}` : value;
      return `"${safeValue.replaceAll('"', '""')}"`;
    };
    const csvRows = [
      ["Student Name", "Email", "Student ID", "Registration Date", "Status"],
      ...filtered.map((item) => [item.studentName, item.email, item.studentId, formatDateTime(item.registeredAt), item.status]),
    ];
    const csv = csvRows.map((row) => row.map(csvValue).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${ownedEvent.id}-attendees.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <ModuleLayout title="Event Attendees" subtitle="View and manage students registered for this event." links={links}>
      <Link to="/organizer" className="back-link"><ArrowLeft size={16} /> My events</Link>
      <section className="attendee-event-summary">
        <div className="attendee-event-summary__top">
          <div><p className="attendee-event-summary__meta">{event.category} · {event.eventType}</p><h2 className="attendee-event-summary__title">{event.title}</h2><p className="attendee-event-summary__copy">{formatDate(event.date)} · {event.eventType === "Online" ? "Online" : event.location}</p></div>
          <StatusBadge status={event.status} />
        </div>
        <div className="attendee-summary-grid">
          <Stat icon={<Users size={18} />} label="Total capacity" value={event.capacity} />
          <Stat icon={<Users size={18} />} label="Registered students" value={activeCount} />
          <Stat icon={<Users size={18} />} label="Available seats" value={Math.max(0, event.capacity - activeCount)} />
        </div>
      </section>

      <section className="attendee-panel">
        <div className="attendee-panel__heading">
          <div><h2 className="attendee-panel__title">Registrations</h2><p className="attendee-panel__count">{filtered.length} student{filtered.length === 1 ? "" : "s"} found</p></div>
          <button type="button" onClick={exportCsv} className="button button--secondary"><Download size={16} /> Export CSV</button>
        </div>
        <div className="attendee-toolbar">
          <label className="attendee-search"><span className="sr-only">Search attendees</span><Search size={17} className="attendee-search__icon" /><input className="field__control" placeholder="Search by name, email, or student ID" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} /></label>
          <label className="sr-only" htmlFor="registration-status">Filter by registration status</label><select id="registration-status" className="field__control" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option>All statuses</option><option>Confirmed</option><option>Pending</option><option>Cancelled</option></select>
        </div>
        {rows.length ? <>
          <div className="attendee-table-wrap"><table className="attendee-table">
            <thead><tr><th>Student</th><th>Student ID</th><th><button type="button" onClick={() => setSortOldest((value) => !value)} className="attendee-table__sort">Registration date {sortOldest ? <ArrowUp size={13} /> : <ArrowDown size={13} />}</button></th><th>Status</th><th className="attendee-table__align-right">Details</th></tr></thead>
            <tbody>{rows.map((item) => <tr key={item.id}><td><p className="attendee-table__name">{item.studentName}</p><p className="attendee-table__email">{item.email}</p></td><td>{item.studentId || "—"}</td><td>{formatDateTime(item.registeredAt)}</td><td><StatusBadge status={item.status} /></td><td className="attendee-table__align-right"><button type="button" onClick={() => setSelected(item.id)} className="attendee-table__action">View details</button></td></tr>)}</tbody>
          </table></div>
          <div className="attendee-pagination"><span>Page {Math.min(page, maxPages)} of {maxPages}</span><div className="attendee-pagination__controls"><button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="attendee-pagination__button">Previous</button><button type="button" disabled={page >= maxPages} onClick={() => setPage((value) => value + 1)} className="attendee-pagination__button">Next</button></div></div>
        </> : <div className="attendee-empty"><EmptyState title="No students found" description={event.registrations.length ? "Try changing your search or status filter." : "Students who register for this event will appear here."} /></div>}
      </section>

      {selectedAttendee && <div className="dialog-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setSelected(null); }}>
        <section role="dialog" aria-modal="true" aria-labelledby="attendee-title" className="attendee-dialog">
          <div className="attendee-dialog__heading"><div><p className="attendee-dialog__eyebrow">Attendee details</p><h2 id="attendee-title" className="attendee-dialog__title">{selectedAttendee.studentName}</h2></div><button ref={closeButtonRef} type="button" aria-label="Close details" onClick={() => setSelected(null)} className="attendee-dialog__close"><X size={18} /></button></div>
          <dl className="attendee-dialog__details"><Detail label="Email" value={selectedAttendee.email} /><Detail label="Student ID" value={selectedAttendee.studentId || "Not provided"} /><Detail label="Registered" value={formatDateTime(selectedAttendee.registeredAt)} /><div><dt>Status</dt><dd><StatusBadge status={selectedAttendee.status} /></dd></div></dl>
        </section>
      </div>}
    </ModuleLayout>
  );
}

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: number }) {
  return <div className="attendee-stat"><span className="attendee-stat__icon">{icon}</span><p className="attendee-stat__value">{value}</p><p className="attendee-stat__label">{label}</p></div>;
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div><dt>{label}</dt><dd>{value}</dd></div>;
}
