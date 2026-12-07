import type { ModuleLink } from "../../components/ModuleLayout";

export const adminLinks: ModuleLink[] = [
  { to: "/admin/dashboard", label: "Dashboard", end: true },
  { to: "/admin/requests", label: "Requests" },
  { to: "/admin/events", label: "Events management" },
  { to: "/admin/profile", label: "Profile" },
  { to: "/settings", label: "Settings" },
];
