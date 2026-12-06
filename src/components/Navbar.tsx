import { NavLink } from "react-router-dom";
import { CalendarDays } from "lucide-react";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/events", label: "Explore events" },
  { to: "/my-registrations", label: "My registrations" },
  { to: "/organizer/dashboard", label: "Organizer" },
  { to: "/admin/requests", label: "Admin requests" },
];

export default function Navbar() {
  return (
    <header className="site-header">
      <nav className="container-page site-nav" aria-label="Main navigation">
        <NavLink to="/" className="brand">
          <span className="brand__mark"><CalendarDays size={18} /></span>
          CampusHub
        </NavLink>
        <div className="site-nav__links">
          {links.map(({ to, label, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `site-nav__link${isActive ? " is-active" : ""}`}>
              {label}
            </NavLink>
          ))}
          <span className="demo-pill">Demo mode</span>
        </div>
      </nav>
    </header>
  );
}
