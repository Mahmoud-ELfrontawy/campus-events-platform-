// Page by Mahmoud Mohamed
import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import EventCard from "../components/EventCard";
import PageHeading from "../components/PageHeading";
import EmptyState from "../components/ui/EmptyState";
import Button from "../components/ui/Button";
import { useCampusHub } from "../context/CampusHubContext";
import { EVENT_CATEGORIES } from "../types/event.types";

export default function Events() {
  const { events } = useCampusHub();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [sort, setSort] = useState("date");
  const visible = useMemo(() => events.filter((event) => {
    const text = `${event.title} ${event.eventName} ${event.location ?? ""} ${event.organizerName}`.toLowerCase();
    return event.status === "Published" && text.includes(query.toLowerCase()) && (category === "All categories" || event.category === category);
  }).sort((a, b) => sort === "popular"
    ? b.registrations.filter((item) => item.status !== "Cancelled").length - a.registrations.filter((item) => item.status !== "Cancelled").length
    : a.date.localeCompare(b.date)), [events, query, category, sort]);

  function clearFilters() { setQuery(""); setCategory("All categories"); setSort("date"); }

  return (
    <main className="container-page page-main">
      <PageHeading title="Explore events" description="Find your next opportunity to learn, connect, compete, and create memories." />
      <section className="event-filters">
        <div className="event-filters__controls">
          <label className="event-filters__search"><span className="sr-only">Search events</span><Search size={17} className="event-filters__search-icon" /><input className="field__control" placeholder="Search events, places, organizers…" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
          <label className="sr-only" htmlFor="event-category">Filter by category</label><select id="event-category" className="field__control" value={category} onChange={(e) => setCategory(e.target.value)}><option>All categories</option>{EVENT_CATEGORIES.map((item) => <option key={item}>{item}</option>)}</select>
          <label className="sr-only" htmlFor="event-sort">Sort events</label><select id="event-sort" className="field__control" value={sort} onChange={(e) => setSort(e.target.value)}><option value="date">Date: soonest</option><option value="popular">Most registered</option></select>
        </div>
        <div className="event-filters__summary"><p className="event-filters__count">{visible.length} event{visible.length === 1 ? "" : "s"} found</p><button type="button" onClick={clearFilters} className="event-filters__clear"><SlidersHorizontal size={14} /> Clear filters</button></div>
      </section>
      {visible.length ? <div className="event-grid">{visible.map((event) => <EventCard key={event.id} event={event} />)}</div> : <EmptyState title="No events found" description="Try changing the search or category filters." action={<Button variant="secondary" onClick={clearFilters}>Clear filters</Button>} />}
    </main>
  );
}
