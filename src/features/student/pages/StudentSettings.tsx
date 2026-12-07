// Page by Mahmoud Mohamed
import { tr } from "../../../i18n";
import { useEffect, useState } from "react";
import { Bell, CalendarClock, Mail, Save, Sparkles, UserRound } from "lucide-react";
import AppearanceSettings from "../../../components/AppearanceSettings";
import Button from "../../../components/ui/Button";
import ModuleLayout from "../../../components/ModuleLayout";
import { useCampusHub } from "../../../context/CampusHubContext";
import type { StudentSettings } from "../../../types/student.types";
import { studentLinks } from "../studentLinks";

const preferenceRows: { key: keyof StudentSettings; title: string; description: string; icon: typeof Bell }[] = [
  { key: "registrationUpdates", title: "Registration updates", description: "Show a preference for updates about your event registrations.", icon: Mail },
  { key: "eventReminders", title: "Event reminders", description: "Keep reminders enabled for events you are registered to attend.", icon: CalendarClock },
  { key: "eventRecommendations", title: "Event recommendations", description: "Allow the dashboard to highlight events that may interest you.", icon: Sparkles },
];

export default function StudentSettingsPage() {
  const { studentProfile, studentSettings, updateStudentSettings, notify } = useCampusHub();
  const [form, setForm] = useState<StudentSettings>({ ...studentSettings });

  useEffect(() => setForm({ ...studentSettings }), [studentSettings]);

  function save() {
    updateStudentSettings(form);
    notify("Student settings saved.");
  }

  return <ModuleLayout title={"Student Settings"} subtitle="Review your account and set your CampusHub demo preferences." links={studentLinks}>
    <section className="student-settings-account">
      <div className="student-settings-account__icon"><UserRound size={20} /></div><div><span className="student-settings-account__eyebrow">{tr("Account summary")}</span><h2>{studentProfile.name}</h2><p>{studentProfile.email}</p></div><span className="student-settings-account__role">{tr(studentProfile.role)}</span>
      <dl><div><dt>{tr("Student ID")}</dt><dd>{studentProfile.studentId || tr("Not added")}</dd></div><div><dt>{tr("Department")}</dt><dd>{studentProfile.department || tr("Not added")}</dd></div></dl>
    </section>

    <AppearanceSettings />

    <section className="student-settings-panel">
      <div className="student-settings-panel__heading"><div><span className="student-profile-form__eyebrow">{tr("Your preferences")}</span><h2>{tr("Notifications")}</h2><p>{tr("These switches save a demo preference only; no email or push messages are sent.")}</p></div><Bell size={20} /></div>
      <div className="student-preference-list">{preferenceRows.map(({ key, title, description, icon: Icon }) => <label className="student-preference" key={key}><span className="student-preference__icon"><Icon size={18} /></span><span className="student-preference__copy"><strong>{tr(title)}</strong><small>{tr(description)}</small></span><input type="checkbox" checked={form[key]} onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.checked }))} /><span className="student-preference__switch" aria-hidden="true" /></label>)}</div>
      <div className="student-settings-footer"><p>{tr("Preferences are stored with your shared CampusHub demo data in this browser.")}</p><Button onClick={save} icon={<Save size={16} />}>{tr("Save settings")}</Button></div>
    </section>
  </ModuleLayout>;
}
