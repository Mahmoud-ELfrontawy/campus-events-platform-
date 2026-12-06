// Page by Mahmoud Mohamed
import { ArrowLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import ModuleLayout from "../../../components/ModuleLayout";
import EventForm from "../components/EventForm";
import { useCampusHub } from "../../../context/CampusHubContext";
import type { EventInput, EventStatus } from "../../../types/event.types";

const links = [
  { to: "/organizer", label: "My events", end: true },
  { to: "/organizer/events/create", label: "Create event", end: true },
];

export default function CreateEvent() {
  const { createEvent, notify } = useCampusHub();
  const navigate = useNavigate();

  function save(input: EventInput, status: EventStatus) {
    createEvent({ ...input, status });
    notify(status === "Published" ? "Event published and added to Explore events." : "Event saved as a draft.");
    navigate("/organizer");
  }

  return (
    <ModuleLayout title="Create New Event" subtitle="Create and publish a new campus event for students." links={links}>
      <Link to="/organizer" className="back-link"><ArrowLeft size={16} /> My events</Link>
      <EventForm mode="create" onSubmit={save} onCancel={() => navigate("/organizer")} />
    </ModuleLayout>
  );
}
