// Page by Mahmoud Mohamed
import { tr } from "../../../i18n";
import { ArrowLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import ModuleLayout from "../../../components/ModuleLayout";
import { useCampusHub } from "../../../context/CampusHubContext";
import type { RequestInput } from "../../../types/request.types";
import RequestForm from "../components/RequestForm";
import { adminLinks } from "../adminLinks";

export default function CreateRequest() {
  const { events, createRequest, notify } = useCampusHub();
  const navigate = useNavigate();

  function submit(input: RequestInput) {
    const request = createRequest(input);
    notify("Request submitted. Its status is Pending.");
    navigate(`/admin/requests/${request.id}`);
  }

  return (
    <ModuleLayout title={"Create New Request"} subtitle="Submit a request for administrative review." links={adminLinks}>
      <Link to="/admin/requests" className="back-link"><ArrowLeft size={16} /> {" "}{tr("Back to requests")}</Link>
      <div className="request-submit-notice">{tr("This frontend demo submits as Campus Tech Club. Requests are stored in this browser and do not contact an administration server.")}</div>
      <RequestForm mode="create" events={events} onSubmit={submit} onCancel={() => navigate("/admin/requests")} />
    </ModuleLayout>
  );
}
