import { tr } from "../../../i18n";
import type { CampusEventWithRegistrations, EventStatus } from "../../../types/event.types";
import type { CampusUser } from "../../../types/student.types";
import { confirmedRegistrationCount } from "../../../utils/studentUtils";

const statuses: EventStatus[] = ["Published", "Draft", "Cancelled", "Completed"];

export default function EventsAnalytics({ events, users }: { events: CampusEventWithRegistrations[]; users: CampusUser[] }) {
  const categoryCounts = countBy(events, (event) => event.category || "Other");
  const statusCounts = statuses.map((status) => ({ label: status, value: events.filter((event) => event.status === status).length }));
  const registrationCounts = [...events]
    .map((event) => ({ label: event.title, value: confirmedRegistrationCount(event) }))
    .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label))
    .slice(0, 5);
  const roleCounts = ["Student", "Organizer", "Admin"].map((role) => ({ label: role, value: users.filter((user) => user.role === role).length }));

  return <section className="admin-analytics" aria-labelledby="admin-analytics-title">
    <div className="admin-dashboard-section-heading"><div><p className="workspace-kicker">{tr("Platform insights")}</p><h2 id="admin-analytics-title">{tr("Analytics")}</h2></div></div>
    <div className="admin-analytics-grid">
      <ChartCard title="Events by category" rows={categoryCounts} empty="No events to chart yet." />
      <ChartCard title="Events by status" rows={statusCounts} empty="No events to chart yet." />
      <ChartCard title="Confirmed registrations by event" rows={registrationCounts} empty="No events to chart yet." />
      <ChartCard title="Users by role" rows={roleCounts} empty="No users to chart yet." />
    </div>
  </section>;
}

function ChartCard({ title, rows, empty }: { title: string; rows: { label: string; value: number }[]; empty: string }) {
  const maximum = Math.max(1, ...rows.map((row) => row.value));
  return <article className="admin-chart-card">
    <h3>{tr(title)}</h3>
    {rows.length ? <ul className="admin-chart-list">{rows.map(({ label, value }) => <li className="admin-chart-row" key={label}>
      <div className="admin-chart-row__heading"><span title={tr(label)}>{tr(label)}</span><strong>{value.toLocaleString()}</strong></div>
      <div className="admin-chart-row__track" aria-hidden="true"><span style={{ width: `${Math.max(value > 0 ? 5 : 0, (value / maximum) * 100)}%` }} /></div>
    </li>)}</ul> : <p className="admin-chart-empty">{tr(empty)}</p>}
  </article>;
}

function countBy<T>(items: T[], getLabel: (item: T) => string) {
  const counts = new Map<string, number>();
  items.forEach((item) => {
    const label = getLabel(item);
    counts.set(label, (counts.get(label) ?? 0) + 1);
  });
  return [...counts.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value || a.label.localeCompare(b.label));
}
