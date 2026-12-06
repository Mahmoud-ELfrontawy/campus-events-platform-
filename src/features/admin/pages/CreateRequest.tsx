// Page by Mahmoud Mohamed
import { ArrowLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import ModuleLayout from "../../../components/ModuleLayout";
import { useCampusHub } from "../../../context/CampusHubContext";
import type { RequestInput } from "../../../types/request.types";
import RequestForm from "../components/RequestForm";

const links = [
  { to: "/admin", label: "Overview", end: true },
  { to: "/admin/requests", label: "Requests", end: true },
  { to: "/admin/requests/create", label: "Create request", end: true },
];

export default function CreateRequest() {
  const { events, createRequest, notify } = useCampusHub();
  const navigate = useNavigate();

  function submit(input: RequestInput) {
    const request = createRequest(input);
    notify("Request submitted. Its status is Pending.");
    navigate(`/admin/requests/${request.id}`);
  }

  return (
    <ModuleLayout title="Create New Request" subtitle="Submit a request for administrative review." links={links}>
      <Link to="/admin/requests" className="back-link"><ArrowLeft size={16} /> Back to requests</Link>
      <div className="request-submit-notice">This frontend demo submits as Campus Tech Club. Requests are stored in this browser and do not contact an administration server.</div>
      <RequestForm mode="create" events={events} onSubmit={submit} onCancel={() => navigate("/admin/requests")} />
    </ModuleLayout>
  );
}
