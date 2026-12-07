import { Navigate } from "react-router-dom";
import AppearanceSettings from "../components/AppearanceSettings";
import ModuleLayout from "../components/ModuleLayout";
import PageHeading from "../components/PageHeading";
import { useCampusHub } from "../context/CampusHubContext";
import { adminLinks } from "../features/admin/adminLinks";
import { tr } from "../i18n";
import type { ModuleLink } from "../components/ModuleLayout";

const organizerLinks: ModuleLink[] = [
  { to: "/organizer/dashboard", label: "Dashboard", end: true },
  { to: "/organizer/events", label: "My events", end: true },
  { to: "/organizer/events/create", label: "Create event", end: true },
  { to: "/organizer/profile", label: "Profile", end: true },
  { to: "/settings", label: "Settings", end: true },
];

export default function SettingsPage() {
  const { currentUser } = useCampusHub();

  if (currentUser?.role === "Student") return <Navigate to="/student/settings" replace />;

  if (currentUser?.role === "Organizer") {
    return <ModuleLayout title="Settings" subtitle="Choose your language and appearance preferences for CampusHub." links={organizerLinks}>
      <AppearanceSettings />
    </ModuleLayout>;
  }

  if (currentUser?.role === "Admin") {
    const links: ModuleLink[] = adminLinks;
    return <ModuleLayout title="Settings" subtitle="Choose your language and appearance preferences for CampusHub." links={links}>
      <AppearanceSettings />
    </ModuleLayout>;
  }

  return <main className="container-page page-main settings-public-page">
    <PageHeading title={"Settings"} description={"Choose your language and appearance preferences for CampusHub."} />
    <AppearanceSettings />
    <p className="settings-public-page__note">{tr("These preferences are saved in this browser.")}</p>
  </main>;
}
