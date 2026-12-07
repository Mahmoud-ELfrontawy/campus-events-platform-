// Page by Mahmoud Mohamed
import { tr } from "../i18n";
import { useMemo, useState } from "react";
import { CalendarDays, Search, SlidersHorizontal, X } from "lucide-react";
import { useLocation } from "react-router-dom";
import EventCard from "../components/EventCard";
import PageHeading from "../components/PageHeading";
import EmptyState from "../components/ui/EmptyState";
import Button from "../components/ui/Button";
import { useCampusHub } from "../context/CampusHubContext";
import { EVENT_CATEGORIES, type CampusEvent } from "../types/event.types";
import { localDateString } from "../utils/dateUtils";
import { confirmedRegistrationCount, eventHasEnded } from "../utils/studentUtils";

type DateFilter = "all" | "today" | "week" | "month" | "custom";
type AvailabilityFilter = "all" | "available" | "full";
type SortOption = "upcoming" | "recent" | "alphabetical";

function weekBounds(date = new Date()) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const offset = (start.getDay() + 6) % 7;
  start.setDate(start.getDate() - offset);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  return { start: localDateString(start), end: localDateString(end) };
}

function matchesDate(event: CampusEvent, filter: DateFilter, customDate: string, today: string) {
  if (filter === "all") return true;
  if (filter === "today") return event.date === today;
  if (filter === "month") return event.date.slice(0, 7) === today.slice(0, 7);
  if (filter === "custom") return Boolean(customDate) && event.date === customDate;
  const { start, end } = weekBounds();
  return event.date >= start && event.date <= end;
}

function eventStartTime(event: CampusEvent) {
  return new Date(`${event.date}T${event.startTime || "00:00"}`).getTime();
}

export default function Events() {
  const { events } = useCampusHub();
  const location = useLocation();
  const isStudentRoute = location.pathname.startsWith("/student/events");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [customDate, setCustomDate] = useState("");
  const [availability, setAvailability] = useState<AvailabilityFilter>("all");
  const [sort, setSort] = useState<SortOption>("upcoming");
  const today = localDateString();

  const visible = useMemo(() => events.filter((event) => {
    const searchable = `${event.title} ${event.eventName} ${event.description} ${event.category} ${event.location ?? ""} ${event.organizerName}`.toLowerCase();
    const confirmed = confirmedRegistrationCount(event);
    const full = confirmed >= event.capacity;
    return event.status === "Published"
      && !eventHasEnded(event)
      && searchable.includes(query.trim().toLowerCase())
      && (category === "all" || event.category === category)
      && matchesDate(event, dateFilter, customDate, today)
      && (availability === "all" || (availability === "full" ? full : !full));
  }).sort((a, b) => {
    if (sort === "recent") return b.createdAt.localeCompare(a.createdAt);
    if (sort === "alphabetical") return a.title.localeCompare(b.title);
    return eventStartTime(a) - eventStartTime(b);
  }), [events, query, category, dateFilter, customDate, availability, sort, today]);

  function clearFilters() {
    setQuery("");
    setCategory("all");
    setDateFilter("all");
    setCustomDate("");
    setAvailability("all");
    setSort("upcoming");
  }

  const hasFilters = Boolean(query || category !== "all" || dateFilter !== "all" || availability !== "all" || sort !== "upcoming");

  return <main className="container-page page-main">
    <PageHeading title={"Discover Campus Events"} description="Explore workshops, activities, conferences and opportunities happening around your campus." />
    <section className="event-filters" aria-label={tr("Search and filter events")}>
      <div className="event-filters__controls">
        <label className="event-filters__search"><span className="sr-only">{tr("Search events")}</span><Search size={17} className="event-filters__search-icon" /><input className="field__control" placeholder={tr("Search title, description, category, location…")} value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        <label className="sr-only" htmlFor="event-category">{tr("Filter by category")}</label><select id="event-category" className="field__control" value={category} onChange={(event) => setCategory(event.target.value)}><option value="all">{tr("All categories")}</option>{EVENT_CATEGORIES.map((item) => <option key={item} value={item}>{tr(item)}</option>)}</select>
        <label className="sr-only" htmlFor="event-date-filter">{tr("Filter by date")}</label><select id="event-date-filter" className="field__control" value={dateFilter} onChange={(event) => setDateFilter(event.target.value as DateFilter)}><option value="all">{tr("All dates")}</option><option value="today">{tr("Today")}</option><option value="week">{tr("This week")}</option><option value="month">{tr("This month")}</option><option value="custom">{tr("Choose a date")}</option></select>
        {dateFilter === "custom" && <label className="event-filters__custom-date"><span className="sr-only">{tr("Choose event date")}</span><CalendarDays size={16} /><input className="field__control" type="date" value={customDate} onChange={(event) => setCustomDate(event.target.value)} aria-label={tr("Choose event date")} /></label>}
        <label className="sr-only" htmlFor="event-availability">{tr("Filter by seat availability")}</label><select id="event-availability" className="field__control" value={availability} onChange={(event) => setAvailability(event.target.value as AvailabilityFilter)}><option value="all">{tr("All events")}</option><option value="available">{tr("Available seats")}</option><option value="full">{tr("Fully booked")}</option></select>
        <label className="sr-only" htmlFor="event-sort">{tr("Sort events")}</label><select id="event-sort" className="field__control" value={sort} onChange={(event) => setSort(event.target.value as SortOption)}><option value="upcoming">{tr("Upcoming first")}</option><option value="recent">{tr("Latest added")}</option><option value="alphabetical">{tr("Alphabetical")}</option></select>
      </div>
      <div className="event-filters__summary"><p className="event-filters__count">{tr("Results: {{count}} events", { count: visible.length })}</p><button type="button" onClick={clearFilters} className="event-filters__clear" disabled={!hasFilters}><SlidersHorizontal size={14} /> {" "}{tr("Clear filters")}</button></div>
    </section>

    {visible.length ? <div className="event-grid">{visible.map((event) => <EventCard key={event.id} event={event} detailsPath={isStudentRoute ? (id) => `/student/events/${id}` : undefined} />)}</div> : <EmptyState title={query || hasFilters ? "No events match these filters" : "No upcoming events yet"} description={query || hasFilters ? "Try a different search or clear your filters to see more campus events." : "Published campus events will appear here when organizers share them."} action={<Button variant="secondary" onClick={clearFilters} icon={hasFilters ? <X size={15} /> : undefined}>{tr("Clear filters")}</Button>} />}
  </main>;
}
