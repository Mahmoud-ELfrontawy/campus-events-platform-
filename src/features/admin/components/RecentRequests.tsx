import { tr } from "../../../i18n";
import { ArrowRight, ClipboardList } from "lucide-react";
import { Link } from "react-router-dom";
import StatusBadge from "../../../components/ui/StatusBadge";
import type { CampusRequest } from "../../../types/request.types";
import { formatDate } from "../../../utils/dateUtils";

export default function RecentRequests({ requests }: { requests: CampusRequest[] }) {
  const recent = [...requests].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  return <section className="admin-recent-panel" aria-labelledby="admin-recent-requests-title">
    <div className="admin-recent-panel__heading"><div><h2 id="admin-recent-requests-title">{tr("Recent requests")}</h2><p>{tr("Review incoming requests using the shared admin workflow.")}</p></div><Link className="text-link" to="/admin/requests">{tr("Manage requests")}<ArrowRight size={15} /></Link></div>
    {recent.length ? <ul className="admin-recent-list">{recent.map((request) => <li key={request.id} className="admin-recent-request">
      <span className="admin-recent-request__icon"><ClipboardList size={17} /></span>
      <div className="admin-recent-request__main"><Link to={`/admin/requests/${request.id}`} className="admin-recent-request__title">{tr(request.title)}</Link><span>{tr("Submitted by")} {tr(request.submittedBy)} · {formatDate(request.createdAt)}</span></div>
      <StatusBadge status={request.status} />
    </li>)}</ul> : <p className="admin-recent-empty">{tr("No requests match these filters")}</p>}
  </section>;
}
