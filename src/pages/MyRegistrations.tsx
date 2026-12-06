// Page by Mahmoud Mohamed
import { CalendarDays } from "lucide-react";
import { Link } from "react-router-dom";
import EventCard from "../components/EventCard";
import PageHeading from "../components/PageHeading";
import EmptyState from "../components/ui/EmptyState";
import { useCampusHub } from "../context/CampusHubContext";

export default function MyRegistrations() {
  const { events } = useCampusHub();
  const mine = events.filter((event) => event.registrations.some((registration) => registration.email === "student@campus.test" && registration.status !== "Cancelled"));

  return (
    <main className="container-page page-main">
      <PageHeading title="My registrations" description="Keep track of the events you have signed up for." />
      {mine.length ? <>
        <div className="registration-count"><CalendarDays size={17} />{mine.length} registered event{mine.length === 1 ? "" : "s"}</div>
        <div className="event-grid">{mine.map((event) => <EventCard key={event.id} event={event} />)}</div>
      </> : <EmptyState title="No registrations yet" description="Explore events and register as the demo student to see them here." action={<Link to="/events" className="button button--primary">Explore events</Link>} />}
    </main>
  );
}
