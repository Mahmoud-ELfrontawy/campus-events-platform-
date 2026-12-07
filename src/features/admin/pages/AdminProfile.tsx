// Page by Mahmoud Mohamed
import { tr } from "../../../i18n";
import { useEffect, useState, type FormEvent } from "react";
import { BadgeCheck, ImagePlus, Mail, ShieldCheck, Trash2, UserRound } from "lucide-react";
import Button from "../../../components/ui/Button";
import EmptyState from "../../../components/ui/EmptyState";
import ModuleLayout from "../../../components/ModuleLayout";
import { useCampusHub } from "../../../context/CampusHubContext";
import type { AdminProfile as AdminProfileData } from "../../../services/localStorageService";
import { MAX_IMAGE_SIZE, readFileAsDataUrl } from "../../../utils/fileUtils";
import { adminLinks } from "../adminLinks";

export default function AdminProfile() {
  const { currentUser, users, updateAdminProfile, notify } = useCampusHub();
  const [form, setForm] = useState<AdminProfileData>({ name: currentUser?.name ?? "", email: currentUser?.email ?? "", image: currentUser?.image ?? "" });
  const [error, setError] = useState("");
  const [imageError, setImageError] = useState("");

  useEffect(() => {
    setForm({ name: currentUser?.name ?? "", email: currentUser?.email ?? "", image: currentUser?.image ?? "" });
  }, [currentUser]);

  async function chooseImage(file?: File) {
    setImageError("");
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) return setImageError("Choose a PNG, JPG, or WEBP profile image.");
    if (file.size > MAX_IMAGE_SIZE) return setImageError("The profile image must be 2 MB or smaller.");
    try {
      const image = await readFileAsDataUrl(file);
      setForm((current) => ({ ...current, image }));
    } catch {
      setImageError("This image could not be previewed.");
    }
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!currentUser || currentUser.role !== "Admin") return;
    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    if (name.length < 2 || name.length > 80) return setError("Enter a name between 2 and 80 characters.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return setError("Enter a valid email address.");
    if (users.some((user) => user.id !== currentUser.id && user.email.trim().toLowerCase() === email)) return setError("An account with this email already exists.");
    setError("");
    updateAdminProfile({ ...form, name, email });
    notify("Admin profile saved.");
  }

  if (!currentUser || currentUser.role !== "Admin") return <ModuleLayout title={"Admin Profile"} subtitle="Update administrator contact details." links={adminLinks}><EmptyState title={"Admin access required"} description="Sign in with an administrator account to edit this profile." /></ModuleLayout>;

  return <ModuleLayout title={"Admin Profile"} subtitle="Manage your administrator contact information and profile image." links={adminLinks}>
    <form className="admin-profile-form" onSubmit={save} noValidate>
      <section className="admin-profile-card admin-profile-card--editable">
        <div className="admin-profile-card__heading"><div className="admin-profile-card__avatar">{form.image ? <img src={form.image} alt={tr("Profile preview")} /> : <UserRound size={25} />}</div><div><span className="admin-profile-card__eyebrow">{tr("Administrator account")}</span><h2>{form.name || tr("Admin Team")}</h2><p>{tr("CampusHub platform administration")}</p></div><span className="admin-profile-card__badge"><BadgeCheck size={15} />{tr("Admin")}</span></div>
        <div className="admin-profile-image-actions"><label className="button button--secondary admin-profile-image-upload"><ImagePlus size={15} />{tr("Choose profile image")}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => { void chooseImage(event.target.files?.[0]); event.currentTarget.value = ""; }} /></label>{form.image && <Button type="button" variant="ghost" onClick={() => setForm((current) => ({ ...current, image: "" }))} icon={<Trash2 size={15} />}>{tr("Remove image")}</Button>}<span>{tr("PNG, JPG, or WEBP, up to 2 MB.")}</span></div>
        {imageError && <p className="field__error" role="alert">{tr(imageError)}</p>}
        <div className="admin-profile-edit-fields">
          <label className="field">{tr("Admin name")}<input className="field__control" autoComplete="name" maxLength={80} value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} /></label>
          <label className="field">{tr("Email")}<input className="field__control" type="email" autoComplete="email" maxLength={254} value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} /></label>
          <div className="admin-profile-readonly"><span><ShieldCheck size={16} />{tr("Role")}</span><strong>{tr("Admin")}</strong><small>{tr("Your role and account ID cannot be changed here.")}</small></div>
        </div>
        {error && <p className="auth-form__error" role="alert">{tr(error)}</p>}
        <div className="admin-profile-form__footer"><span><Mail size={15} />{tr("Changes are saved in the shared CampusHub demo data in this browser.")}</span><Button type="submit">{tr("Save profile")}</Button></div>
      </section>
    </form>
  </ModuleLayout>;
}
