// Page by Mahmoud Mohamed
import { ArrowLeft, Eye } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import EmptyState from "../../../components/ui/EmptyState";
import ModuleLayout from "../../../components/ModuleLayout";
import { DEMO_ORGANIZER_ID, useCampusHub } from "../../../context/CampusHubContext";
import type { EventInput, EventStatus } from "../../../types/event.types";
import EventForm from "../components/EventForm";

const links = [
  { to: "/organizer", label: "My events", end: true },
  { to: "/organizer/events/create", label: "Create event", end: true },
];

export default function EditEvent() {
  const { eventId } = useParams<{ eventId: string }>();
  const { events, updateEvent, notify } = useCampusHub();
  const navigate = useNavigate();
  const event = events.find((item) => item.id === eventId);

  function save(input: EventInput, _status: EventStatus) {
    if (!event) return;
    const result = updateEvent(event.id, input);
    if (!result.success) return notify(result.message, "error");
    notify("Event changes saved.");
    navigate("/organizer");
  }

  return (
    <ModuleLayout title="Edit Event" subtitle="Update event details while preserving the existing registrations." links={links}>
      <Link to="/organizer" className="back-link"><ArrowLeft size={16} /> My events</Link>
      {!event || event.organizerId !== DEMO_ORGANIZER_ID ? (
        <EmptyState title="Event unavailable" description="This event does not exist or is not owned by the demo organizer." action={<Link className="text-link" to="/organizer">Return to my events</Link>} />
      ) : <>
        <div className="preview-link-row"><Link to={`/events/${event.id}`} className="text-link"><Eye size={16} /> Preview event</Link></div>
        <EventForm key={event.id} mode="edit" initialData={event} minimumCapacity={event.registrations.filter((item) => item.status !== "Cancelled").length} onSubmit={save} onCancel={() => navigate("/organizer")} />
      </>}
    </ModuleLayout>
  );
}
