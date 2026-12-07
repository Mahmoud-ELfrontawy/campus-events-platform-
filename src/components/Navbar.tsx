import { tr } from "../i18n";
import { useNavigate, NavLink } from "react-router-dom";
import { CalendarDays, LogOut, UserRound } from "lucide-react";
import { useCampusHub } from "../context/CampusHubContext";
import type { CampusRole } from "../types/student.types";

const roleLinks: Record<CampusRole, { to: string; label: string; end?: boolean }[]> = {
  Student: [
    { to: "/student/dashboard", label: "Dashboard" },
    { to: "/student/events", label: "Explore events" },
    { to: "/student/registrations", label: "My registrations" },
    { to: "/student/profile", label: "Profile" },
    { to: "/student/settings", label: "Settings" },
  ],
  Organizer: [
    { to: "/organizer/dashboard", label: "Dashboard" },
    { to: "/organizer/events", label: "My events" },
    { to: "/organizer/events/create", label: "Create event" },
    { to: "/organizer/profile", label: "Profile" },
    { to: "/settings", label: "Settings" },
  ],
  Admin: [
    { to: "/admin/dashboard", label: "Dashboard", end: true },
    { to: "/admin/requests", label: "Requests" },
    { to: "/admin/events", label: "Events management" },
    { to: "/admin/profile", label: "Profile" },
    { to: "/settings", label: "Settings" },
  ],
};

export default function Navbar() {
  const { currentUser, logout, notify } = useCampusHub();
  const navigate = useNavigate();
  const links = currentUser
    ? [{ to: "/", label: tr("Home"), end: true }, ...roleLinks[currentUser.role]]
    : [{ to: "/", label: tr("Home"), end: true }, { to: "/events", label: tr("Explore events") }, { to: "/settings", label: tr("Settings") }, { to: "/login", label: tr("Log in") }, { to: "/register", label: tr("Register") }];

  function signOut() {
    logout();
    notify("You have been logged out.", "info");
    navigate("/");
  }

  return (
    <header className="site-header">
      <nav className="container-page site-nav" aria-label={tr("Main navigation")}>
        <NavLink to="/" className="brand"><span className="brand__mark"><CalendarDays size={18} /></span>{tr("CampusHub")}</NavLink>
        <div className="site-nav__links">
          {links.map(({ to, label, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `site-nav__link${isActive ? " is-active" : ""}`}>{tr(label)}</NavLink>)}
          {currentUser && <span className="site-nav__user"><UserRound size={14} />{tr(currentUser.name)}</span>}
          {currentUser && <button type="button" className="site-nav__logout" onClick={signOut}><LogOut size={15} />{tr("Log out")}</button>}
          <span className="demo-pill">{tr("Demo mode")}</span>
        </div>
      </nav>
    </header>
  );
}
