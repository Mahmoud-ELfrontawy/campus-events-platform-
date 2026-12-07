// Page by Mahmoud Mohamed
import { tr } from "../i18n";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, ClipboardList, Users } from "lucide-react";
import ModuleLayout from "../components/ModuleLayout";
import StatusBadge from "../components/ui/StatusBadge";
import { useCampusHub } from "../context/CampusHubContext";
import { formatDate } from "../utils/dateUtils";
import { adminLinks } from "../features/admin/adminLinks";

export default function Admin() {
  const { events, requests, registrations } = useCampusHub();
  const confirmedRegistrations = registrations.filter((item) => item.status === "Confirmed").length;
  const cards = [
    { label: tr("Campus events"), value: events.length, icon: <CalendarDays size={18} /> },
    { label: tr("Registrations"), value: confirmedRegistrations, icon: <Users size={18} /> },
    { label: tr("Open requests"), value: requests.filter((item) => item.status === "Pending" || item.status === "Under Review").length, icon: <ClipboardList size={18} /> },
  ];

  return (
    <ModuleLayout title={"Administration Overview"} subtitle="Review platform activity and keep request workflows moving." links={adminLinks}>
      <div className="admin-overview-grid">{cards.map((card) => <div key={card.label} className="stat-card"><span className="stat-card__icon">{card.icon}</span><p className="stat-card__value">{card.value}</p><p className="stat-card__label">{card.label}</p></div>)}</div>
      <section className="admin-recent">
        <div className="admin-recent__header"><div><h2 className="request-section__title">{tr("Recent requests")}</h2><p className="request-section__copy">{tr("Review submissions and record an outcome.")}</p></div><Link to="/admin/requests" className="button button--secondary">{tr("View all")}{" "}<ArrowRight size={16} /></Link></div>
        <div className="admin-recent__list">{[...requests].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4).map((request) => <Link key={request.id} to={`/admin/requests/${request.id}`} className="admin-recent__item"><div><p className="admin-recent__id">{request.id} · {formatDate(request.createdAt)}</p><p className="admin-recent__title">{tr(request.title)}</p><p className="admin-recent__submitter">{tr("Submitted by")}{" "}{tr(request.submittedBy)}</p></div><StatusBadge status={request.status} /></Link>)}</div>
      </section>
    </ModuleLayout>
  );
}
