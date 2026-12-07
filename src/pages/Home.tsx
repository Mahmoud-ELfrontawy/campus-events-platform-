// Page by Mahmoud Mohamed
import { tr } from "../i18n";
import { ArrowRight, CalendarDays, Compass, Users } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import EventCard from "../components/EventCard";
import PageHeading from "../components/PageHeading";
import EmptyState from "../components/ui/EmptyState";
import { useCampusHub } from "../context/CampusHubContext";

export default function Home() {
  const { events, registrations } = useCampusHub();
  const featured = events.filter((event) => event.status === "Published").slice(0, 3);
  const registrationCount = registrations.filter((registration) => registration.status === "Confirmed").length;

  return (
    <main>
      <section className="home-hero">
        <div className="container-page home-hero__inner">
          <div><p className="home-hero__eyebrow"><CalendarDays size={14} /> {" "}{tr("CAMPUS EVENTS & ACTIVITIES")}</p><h1 className="home-hero__title">{tr("Make room for what happens")}{" "}<span className="home-hero__accent">{tr("next.")}</span></h1><p className="home-hero__description">{tr("Explore workshops, talks, and campus moments. Find your people and make your time here count.")}</p><div className="home-hero__actions"><Link to="/student/events" className="button button--primary">{tr("Explore events")}{" "}<ArrowRight size={16} /></Link><Link to="/organizer" className="button home-hero__button--secondary">{tr("Organizer workspace")}</Link></div></div>
          <div className="home-hero__stats"><HeroStat icon={<Compass size={20} />} label="Published events" value={featured.length} /><HeroStat icon={<Users size={20} />} label="Student registrations" value={registrationCount} /><div className="home-hero__note"><p className="home-hero__note-kicker">{tr("A campus that moves")}</p><p className="home-hero__note-title">{tr("A shared calendar for learning, connection, and new ideas.")}</p><p className="home-hero__note-copy">{tr("Organizers can publish events and see registrations update in the same demo data.")}</p></div></div>
        </div>
      </section>
      <section className="container-page home-section">
        <div className="home-section__heading-row"><PageHeading title={"Featured events"} description="Start with a few upcoming opportunities from around campus." /><Link to="/student/events" className="home-section__link">{tr("View all events")}{" "}<ArrowRight size={15} /></Link></div>
        {featured.length ? <div className="event-grid">{featured.map((event) => <EventCard key={event.id} event={event} />)}</div> : <EmptyState title={"No published events yet"} description="Published campus events will appear here." />}
      </section>
      <section className="home-features"><div className="container-page home-features__grid"><Feature icon={<Compass size={20} />} title={"Discover"} text="Browse campus events and find something that sparks your interest." /><Feature icon={<CalendarDays size={20} />} title={"Take part"} text="Register for a demo event and keep your plans in one place." /><Feature icon={<Users size={20} />} title={"Bring people together"} text="Organizers can create events and follow attendance from one workspace." /></div></section>
    </main>
  );
}

function HeroStat({ icon, label, value }: { icon: ReactNode; label: string; value: number }) {
  return <div className="home-hero__stat"><span className="home-hero__stat-icon">{icon}</span><p className="home-hero__stat-value">{value}</p><p className="home-hero__stat-label">{tr(label)}</p></div>;
}

function Feature({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return <article className="feature-card"><span className="feature-card__icon">{icon}</span><h2 className="feature-card__title">{tr(title)}</h2><p className="feature-card__copy">{tr(text)}</p></article>;
}
