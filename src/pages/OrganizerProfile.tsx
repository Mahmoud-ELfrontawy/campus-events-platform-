import { tr } from "../i18n";
import { useState, type FormEvent } from "react";
import { Camera, Save, UserRound } from "lucide-react";
import ModuleLayout from "../components/ModuleLayout";
import { useCampusHub } from "../context/CampusHubContext";
import { organizerLinks } from "./Organizer";

export default function OrganizerProfile() {
  const { organizerProfile, updateOrganizerProfile, notify } = useCampusHub();
  const [form, setForm] = useState(organizerProfile);
  const [imageError, setImageError] = useState(false);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = form.name.trim();
    const email = form.email.trim();
    if (!name || !email) { notify("Name and email are required.", "error"); return; }
    updateOrganizerProfile({ ...form, name, email });
    notify("Organizer profile saved.");
  }
  return <ModuleLayout title={"Organizer Profile"} subtitle="Update the details shown in your organizer workspace." links={organizerLinks}>
    <form className="organizer-profile-form" onSubmit={submit}><div className="organizer-profile-form__heading"><div><span className="organizer-profile-form__eyebrow">{tr("Profile details")}</span><h2>{tr("Your organization")}</h2><p>{tr("Keep your contact and organization details up to date.")}</p></div><div className="organizer-profile-preview">{form.image && !imageError ? <img src={form.image} alt={tr("Organizer profile preview")} onError={() => setImageError(true)} /> : <UserRound size={30} />}<span><Camera size={13} />{tr("Photo preview")}</span></div></div>
      <div className="organizer-profile-fields"><label className="field">{tr("Organizer name")}{" "}<span className="field__required">*</span><input className="field__control" required maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label className="field">{tr("Email")}{" "}<span className="field__required">*</span><input className="field__control" required type="email" maxLength={120} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label><label className="field field--wide">{tr("Profile image URL")}{" "}<span className="field__optional">{tr("(optional)")}</span><input className="field__control" type="url" placeholder="https://example.com/photo.jpg" value={form.image} onChange={(e) => { setImageError(false); setForm({ ...form, image: e.target.value }); }} /><span className="field__hint">{tr("Paste a public image URL to preview it above.")}</span></label><label className="field field--wide">{tr("Organization or department")}{" "}<span className="field__optional">{tr("(optional)")}</span><input className="field__control" maxLength={100} value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} /></label><label className="field field--wide">{tr("Bio")}{" "}<span className="field__optional">{tr("(optional)")}</span><textarea className="field__control" maxLength={500} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></label></div>
      <div className="organizer-profile-form__footer"><p>{tr("Your organizer role and account ID are managed by CampusHub.")}</p><button className="button button--primary" type="submit"><Save size={16} />{tr("Save profile")}</button></div>
    </form>
  </ModuleLayout>;
}
