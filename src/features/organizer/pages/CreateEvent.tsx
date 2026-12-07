// Page by Mahmoud Mohamed
import { tr } from "../../../i18n";
import { ArrowLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import ModuleLayout from "../../../components/ModuleLayout";
import EventForm from "../components/EventForm";
import { useCampusHub } from "../../../context/CampusHubContext";
import type { EventInput, EventStatus } from "../../../types/event.types";
import { organizerLinks } from "../../../pages/Organizer";

export default function CreateEvent() {
  const { createEvent, notify } = useCampusHub();
  const navigate = useNavigate();

  function save(input: EventInput, status: EventStatus) {
    createEvent({ ...input, status });
    notify(status === "Published" ? "Event published and added to Explore events." : "Event saved as a draft.");
    navigate("/organizer/events");
  }

  return (
    <ModuleLayout title={"Create New Event"} subtitle="Create and publish a new campus event for students." links={organizerLinks}>
      <Link to="/organizer/events" className="back-link"><ArrowLeft size={16} /> {" "}{tr("My events")}</Link>
      <EventForm mode="create" onSubmit={save} onCancel={() => navigate("/organizer/events")} />
    </ModuleLayout>
  );
}
