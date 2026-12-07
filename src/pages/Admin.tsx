// Page by Mahmoud Mohamed
import { tr } from "../i18n";
import { ArrowUpRight, CalendarDays, CheckCircle2, CircleDashed, ClipboardList, Users, UserRound, UserRoundCog, XCircle } from "lucide-react";
import { Link } from "react-router-dom";
import ModuleLayout from "../components/ModuleLayout";
import { useCampusHub } from "../context/CampusHubContext";
import AdminStatsGrid from "../features/admin/components/AdminStatsGrid";
import EventsAnalytics from "../features/admin/components/EventsAnalytics";
import RecentEvents from "../features/admin/components/RecentEvents";
import RecentRequests from "../features/admin/components/RecentRequests";
import { adminLinks } from "../features/admin/adminLinks";

export default function Admin() {
  const { events, requests, registrations, users } = useCampusHub();
  const stats = [
    { label: "Total users", value: users.length, icon: <Users size={18} />, tone: "blue" as const },
    { label: "Students", value: users.filter((user) => user.role === "Student").length, icon: <UserRound size={18} />, tone: "cyan" as const },
    { label: "Organizers", value: users.filter((user) => user.role === "Organizer").length, icon: <UserRoundCog size={18} />, tone: "purple" as const },
    { label: "Total events", value: events.length, icon: <CalendarDays size={18} />, tone: "blue" as const },
    { label: "Published events", value: events.filter((event) => event.status === "Published").length, icon: <CheckCircle2 size={18} />, tone: "green" as const },
    { label: "Draft events", value: events.filter((event) => event.status === "Draft").length, icon: <CircleDashed size={18} />, tone: "amber" as const },
    { label: "Cancelled events", value: events.filter((event) => event.status === "Cancelled").length, icon: <XCircle size={18} />, tone: "red" as const },
    { label: "Confirmed registrations", value: registrations.filter((item) => item.status === "Confirmed").length, icon: <Users size={18} />, tone: "cyan" as const },
    { label: "Pending requests", value: requests.filter((request) => request.status === "Pending").length, icon: <ClipboardList size={18} />, tone: "purple" as const },
  ];

  return <ModuleLayout title={"Admin Dashboard"} subtitle="Monitor platform activity and manage campus events." links={adminLinks}>
    <section className="admin-dashboard-section" aria-labelledby="admin-overview-title">
      <div className="admin-dashboard-section-heading"><div><p className="workspace-kicker">{tr("CampusHub overview")}</p><h2 id="admin-overview-title">{tr("Platform statistics")}</h2></div><span className="admin-live-indicator"><span />{tr("Live from shared demo data")}</span></div>
      <AdminStatsGrid items={stats} />
    </section>

    <EventsAnalytics events={events} users={users} />

    <div className="admin-dashboard-lists">
      <RecentEvents events={events} />
      <RecentRequests requests={requests} />
    </div>

    <section className="admin-quick-actions" aria-labelledby="admin-quick-actions-title">
      <div><p className="workspace-kicker">{tr("Workspace shortcuts")}</p><h2 id="admin-quick-actions-title">{tr("Quick actions")}</h2></div>
      <div className="admin-quick-actions__links">
        <QuickLink to="/admin/events" title="Manage events" description="Review status, registrations and event details." />
        <QuickLink to="/admin/requests" title="Manage requests" description="Open the shared request review workflow." />
        <QuickLink to="/admin/profile" title="Admin profile" description="Update your administrator contact details." />
      </div>
    </section>
  </ModuleLayout>;
}

function QuickLink({ to, title, description }: { to: string; title: string; description: string }) {
  return <Link to={to} className="admin-quick-link"><span><strong>{tr(title)}</strong><small>{tr(description)}</small></span><ArrowUpRight size={17} /></Link>;
}
