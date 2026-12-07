// Page by Mahmoud Mohamed
import { tr } from "../../../i18n";
import { BadgeCheck, Mail, ShieldCheck, UserRound } from "lucide-react";
import ModuleLayout from "../../../components/ModuleLayout";
import { useCampusHub } from "../../../context/CampusHubContext";
import { adminLinks } from "../adminLinks";

export default function AdminProfile() {
  const { currentUser } = useCampusHub();

  return <ModuleLayout title={"Admin Profile"} subtitle="Account details for the current CampusHub administrator demo account." links={adminLinks}>
    <section className="admin-profile-card">
      <div className="admin-profile-card__heading"><div className="admin-profile-card__avatar"><UserRound size={25} /></div><div><span className="admin-profile-card__eyebrow">{tr("Administrator account")}</span><h2>{tr(currentUser?.name ?? "Admin Team")}</h2><p>{tr("CampusHub platform administration")}</p></div><span className="admin-profile-card__badge"><BadgeCheck size={15} />{tr("Admin")}</span></div>
      <dl className="admin-profile-card__details"><div><dt><Mail size={15} />{tr("Email")}</dt><dd>{currentUser?.email ?? "admin@campus.test"}</dd></div><div><dt><ShieldCheck size={15} />{tr("Access")}</dt><dd>{tr("Administration workspace")}</dd></div></dl>
      <p className="admin-profile-card__note">{tr("This is a seeded demo account. Account details are read-only in this frontend demo.")}</p>
    </section>
  </ModuleLayout>;
}
