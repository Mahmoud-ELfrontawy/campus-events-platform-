// Page by Mahmoud Mohamed
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, ClipboardList, Users } from "lucide-react";
import ModuleLayout from "../components/ModuleLayout";
import StatusBadge from "../components/ui/StatusBadge";
import { useCampusHub } from "../context/CampusHubContext";
import { formatDate } from "../utils/dateUtils";

const links = [
  { to: "/admin", label: "Overview", end: true },
  { to: "/admin/requests", label: "Requests", end: true },
  { to: "/admin/requests/create", label: "Create request", end: true },
];

export default function Admin() {
  const { events, requests } = useCampusHub();
  const registrations = events.reduce((sum, event) => sum + event.registrations.filter((item) => item.status !== "Cancelled").length, 0);
  const cards = [
    { label: "Campus events", value: events.length, icon: <CalendarDays size={18} /> },
    { label: "Registrations", value: registrations, icon: <Users size={18} /> },
    { label: "Open requests", value: requests.filter((item) => item.status === "Pending" || item.status === "Under Review").length, icon: <ClipboardList size={18} /> },
  ];

  return (
    <ModuleLayout title="Administration Overview" subtitle="Review platform activity and keep request workflows moving." links={links}>
      <div className="admin-overview-grid">{cards.map((card) => <div key={card.label} className="stat-card"><span className="stat-card__icon">{card.icon}</span><p className="stat-card__value">{card.value}</p><p className="stat-card__label">{card.label}</p></div>)}</div>
      <section className="admin-recent">
        <div className="admin-recent__header"><div><h2 className="request-section__title">Recent requests</h2><p className="request-section__copy">Review submissions and record an outcome.</p></div><Link to="/admin/requests" className="button button--secondary">View all <ArrowRight size={16} /></Link></div>
        <div className="admin-recent__list">{[...requests].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4).map((request) => <Link key={request.id} to={`/admin/requests/${request.id}`} className="admin-recent__item"><div><p className="admin-recent__id">{request.id} · {formatDate(request.createdAt)}</p><p className="admin-recent__title">{request.title}</p><p className="admin-recent__submitter">Submitted by {request.submittedBy}</p></div><StatusBadge status={request.status} /></Link>)}</div>
      </section>
    </ModuleLayout>
  );
}
