// Page by Mahmoud Mohamed
import { useMemo, useState } from "react";
import { CalendarPlus, Search } from "lucide-react";
import { Link } from "react-router-dom";
import EventCard from "../components/EventCard";
import ModuleLayout from "../components/ModuleLayout";
import EmptyState from "../components/ui/EmptyState";
import { DEMO_ORGANIZER_ID, useCampusHub } from "../context/CampusHubContext";

const links = [
  { to: "/organizer", label: "My events", end: true },
  { to: "/organizer/events/create", label: "Create event", end: true },
];

export default function Organizer() {
  const { events } = useCampusHub();
  const [query, setQuery] = useState("");
  const mine = useMemo(() => events.filter((event) => event.organizerId === DEMO_ORGANIZER_ID && `${event.title} ${event.category}`.toLowerCase().includes(query.toLowerCase())), [events, query]);
  const published = mine.filter((event) => event.status === "Published").length;
  const registrations = mine.reduce((sum, event) => sum + event.registrations.filter((item) => item.status !== "Cancelled").length, 0);

  return (
    <ModuleLayout title="My Events" subtitle="Create and manage event listings for the campus community." links={links}>
      <div className="organizer-summary-grid">
        <Summary label="Your events" value={mine.length} />
        <Summary label="Published" value={published} />
        <Summary label="Active registrations" value={registrations} />
      </div>
      <div className="organizer-list-heading">
        <div><h2 className="organizer-list-heading__title">Event listings</h2><p className="organizer-list-heading__copy">Events you create appear in the shared event list when published.</p></div>
        <Link to="/organizer/events/create" className="button button--primary"><CalendarPlus size={17} />Create event</Link>
      </div>
      <label className="organizer-search"><span className="sr-only">Search your events</span><Search size={17} className="organizer-search__icon" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search your events" className="field__control" /></label>
      {mine.length ? <div className="event-grid">{mine.map((event) => <EventCard key={event.id} event={event} organizerView />)}</div> : <div><EmptyState title="No events yet" description={query ? "Try a different search." : "Create your first event to start building your campus calendar."} action={!query && <Link to="/organizer/events/create" className="button button--primary"><CalendarPlus size={16} />Create event</Link>} /></div>}
    </ModuleLayout>
  );
}

function Summary({ label, value }: { label: string; value: number }) {
  return <div className="organizer-summary"><p className="organizer-summary__label">{label}</p><p className="organizer-summary__value">{value}</p></div>;
}
