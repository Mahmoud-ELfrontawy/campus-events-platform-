// Page by Mahmoud Mohamed
import { tr } from "../../../i18n";
import { useMemo, useState } from "react";
import { ClipboardList, Search, SlidersHorizontal, SquarePlus } from "lucide-react";
import { Link } from "react-router-dom";
import Button from "../../../components/ui/Button";
import EmptyState from "../../../components/ui/EmptyState";
import ModuleLayout from "../../../components/ModuleLayout";
import StatusBadge from "../../../components/ui/StatusBadge";
import { useCampusHub } from "../../../context/CampusHubContext";
import { REQUEST_STATUSES, REQUEST_TYPES } from "../../../types/request.types";
import { formatDate } from "../../../utils/dateUtils";
import { adminLinks } from "../adminLinks";

export default function AdminRequests() {
  const { requests, events } = useCampusHub();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [type, setType] = useState("All types");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const filtered = useMemo(() => requests.filter((request) => {
    const relatedEvent = events.find((event) => event.id === request.relatedEventId);
    const text = `${request.id} ${request.title} ${request.submittedBy} ${relatedEvent?.title ?? ""}`.toLowerCase();
    const date = request.createdAt.slice(0, 10);
    return text.includes(query.toLowerCase())
      && (status === "All statuses" || request.status === status)
      && (type === "All types" || request.type === type)
      && (!fromDate || date >= fromDate)
      && (!toDate || date <= toDate);
  }).sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [requests, events, query, status, type, fromDate, toDate]);

  const stats = [
    { title: tr("Total requests"), value: requests.length, tone: "", icon: <ClipboardList size={18} /> },
    { title: tr("Pending"), value: requests.filter((item) => item.status === "Pending").length, tone: "request-stat__icon--pending", icon: <ClipboardList size={18} /> },
    { title: tr("Approved"), value: requests.filter((item) => item.status === "Approved").length, tone: "request-stat__icon--approved", icon: <ClipboardList size={18} /> },
    { title: tr("Rejected"), value: requests.filter((item) => item.status === "Rejected").length, tone: "request-stat__icon--rejected", icon: <ClipboardList size={18} /> },
  ];

  function clearFilters() {
    setQuery(""); setStatus("All statuses"); setType("All types"); setFromDate(""); setToDate("");
  }

  return (
    <ModuleLayout title={"Requests Management"} subtitle="Review, track, and manage requests submitted to the administration." links={adminLinks}>
      <div className="request-overview-heading">
        <div><p className="request-overview-heading__title">{tr("Requests overview")}</p><p className="request-overview-heading__copy">{tr("Review event approval, modification, and other submissions.")}</p></div>
        <Link to="/admin/requests/create" className="button button--primary"><SquarePlus size={17} />{tr("Create request")}</Link>
      </div>

      <div className="request-stats-grid">{stats.map((stat) => <div key={stat.title} className="request-stat"><span className={`request-stat__icon ${stat.tone}`}>{stat.icon}</span><p className="request-stat__value">{stat.value}</p><p className="request-stat__label">{stat.title}</p></div>)}</div>

      <section className="request-section">
        <div className="request-section__top"><div className="request-section__heading"><SlidersHorizontal size={18} className="request-section__icon" /><h2 className="request-section__title">{tr("All requests")}</h2></div><p className="request-section__copy">{tr("Showing")}{" "}{filtered.length} {" "}{tr("of")}{" "}{requests.length} {" "}{tr("requests")}</p></div>
        <div className="request-toolbar">
          <label className="request-toolbar__search"><span className="sr-only">{tr("Search requests")}</span><Search size={16} className="request-toolbar__search-icon" /><input className="field__control" placeholder={tr("Search ID, title, or organizer")} value={query} onChange={(e) => setQuery(e.target.value)} /></label>
          <label className="sr-only" htmlFor="request-status-filter">{tr("Filter by status")}</label><select id="request-status-filter" className="field__control" value={status} onChange={(e) => setStatus(e.target.value)}><option value="All statuses">{tr("All statuses")}</option>{REQUEST_STATUSES.map((value) => <option key={value} value={value}>{tr(value)}</option>)}</select>
          <label className="sr-only" htmlFor="request-type-filter">{tr("Filter by type")}</label><select id="request-type-filter" className="field__control" value={type} onChange={(e) => setType(e.target.value)}><option value="All types">{tr("All types")}</option>{REQUEST_TYPES.map((value) => <option key={value} value={value}>{tr(value)}</option>)}</select>
          <label className="request-toolbar__date">{tr("From")}<input aria-label={tr("Submission date from")} type="date" className="field__control" value={fromDate} onChange={(e) => setFromDate(e.target.value)} /></label>
          <label className="request-toolbar__date">{tr("To")}<input aria-label={tr("Submission date to")} type="date" className="field__control" value={toDate} onChange={(e) => setToDate(e.target.value)} /></label>
          <Button variant="ghost" onClick={clearFilters}>{tr("Clear")}</Button>
        </div>
        {filtered.length ? <div className="request-table-wrap"><table className="request-table">
          <thead><tr><th>{tr("Request")}</th><th>{tr("Type")}</th><th>{tr("Submitted by")}</th><th>{tr("Related event")}</th><th>{tr("Submitted")}</th><th>{tr("Status")}</th><th className="request-table__align-right">{tr("Action")}</th></tr></thead>
          <tbody>{filtered.map((request) => {
            const relatedEvent = events.find((event) => event.id === request.relatedEventId);
            return <tr key={request.id}><td><p className="request-table__id">{request.id}</p><p className="request-table__title">{tr(request.title)}</p></td><td>{tr(request.type)}</td><td><p className="request-table__submitter">{tr(request.submittedBy)}</p><p className="request-table__email">{request.submitterEmail}</p></td><td>{relatedEvent ? tr(relatedEvent.title) : "—"}</td><td>{formatDate(request.createdAt)}</td><td><StatusBadge status={request.status} /></td><td className="request-table__align-right"><Link to={`/admin/requests/${request.id}`} className="request-table__action">{tr("View / edit")}</Link></td></tr>;
          })}</tbody>
        </table></div> : <div className="request-empty"><EmptyState title={"No requests match these filters"} description="Try a different search or clear the selected filters." action={<Button variant="secondary" onClick={clearFilters}>{tr("Clear filters")}</Button>} /></div>}
      </section>
    </ModuleLayout>
  );
}
