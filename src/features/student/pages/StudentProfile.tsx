// Page by Mahmoud Mohamed
import { tr } from "../../../i18n";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Camera, ImagePlus, Save, UserRound, X } from "lucide-react";
import Button from "../../../components/ui/Button";
import ModuleLayout from "../../../components/ModuleLayout";
import { useCampusHub } from "../../../context/CampusHubContext";
import { MAX_IMAGE_SIZE, readFileAsDataUrl } from "../../../utils/fileUtils";
import type { StudentProfileInput } from "../../../types/student.types";
import { studentLinks } from "../studentLinks";

const profileFields = (profile: StudentProfileInput): StudentProfileInput => ({ ...profile });

export default function StudentProfilePage() {
  const { studentProfile, updateStudentProfile, notify } = useCampusHub();
  const [form, setForm] = useState<StudentProfileInput>(() => profileFields(studentProfile));
  const [imageError, setImageError] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => setForm(profileFields(studentProfile)), [studentProfile]);

  function changeField<K extends keyof StudentProfileInput>(field: K, value: StudentProfileInput[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function selectImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      notify("Choose an image file to use as your profile photo.", "error");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      notify("Choose an image smaller than 2 MB.", "error");
      event.target.value = "";
      return;
    }
    try {
      changeField("image", await readFileAsDataUrl(file));
      setImageError(false);
    } catch {
      notify("The selected image could not be opened.", "error");
    }
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = form.name.trim();
    const email = form.email.trim();
    if (!name || !email) {
      notify("Name and email are required.", "error");
      return;
    }
    updateStudentProfile({ ...form, name, email, studentId: form.studentId.trim(), department: form.department.trim(), bio: form.bio.trim() });
    notify("Student profile saved.");
  }

  function cancel() {
    setForm(profileFields(studentProfile));
    setImageError(false);
    if (fileInput.current) fileInput.current.value = "";
  }

  return <ModuleLayout title={"Student Profile"} subtitle="Manage the details connected to your CampusHub student workspace." links={studentLinks}>
    <form className="student-profile-form" onSubmit={save}>
      <div className="student-profile-form__heading"><div><span className="student-profile-form__eyebrow">{tr("Personal information")}</span><h2>{tr("Your profile")}</h2><p>{tr("Keep your details current so your campus activity is easy to recognize.")}</p></div>
        <div className="student-profile-photo">{form.image && !imageError ? <img src={form.image} alt={tr("Student profile preview")} onError={() => setImageError(true)} /> : <UserRound size={31} />}<span><Camera size={13} />{tr("Photo")}</span></div>
      </div>

      <div className="student-profile-photo-tools">
        <label className="button button--secondary student-photo-upload"><ImagePlus size={16} />{tr("Choose profile photo")}<input ref={fileInput} type="file" accept="image/*" onChange={selectImage} /></label>
        {form.image && <button type="button" className="student-photo-remove" onClick={() => { changeField("image", ""); setImageError(false); if (fileInput.current) fileInput.current.value = ""; }}><X size={15} />{tr("Remove photo")}</button>}
        <span>{tr("Image files up to 2 MB are stored in this browser for the demo.")}</span>
      </div>

      <div className="student-profile-fields">
        <label className="field">{tr("Full name")}{" "}<span className="field__required">*</span><input className="field__control" required maxLength={80} autoComplete="name" value={form.name} onChange={(event) => changeField("name", event.target.value)} /></label>
        <label className="field">{tr("Email")}{" "}<span className="field__required">*</span><input className="field__control" required type="email" maxLength={120} autoComplete="email" value={form.email} onChange={(event) => changeField("email", event.target.value)} /></label>
        <label className="field">{tr("Student ID")}{" "}<span className="field__optional">{tr("(optional)")}</span><input className="field__control" maxLength={40} value={form.studentId} onChange={(event) => changeField("studentId", event.target.value)} /></label>
        <label className="field">{tr("Department")}{" "}<span className="field__optional">{tr("(optional)")}</span><input className="field__control" maxLength={100} value={form.department} onChange={(event) => changeField("department", event.target.value)} /></label>
        <label className="field field--wide">{tr("Bio")}{" "}<span className="field__optional">{tr("(optional)")}</span><textarea className="field__control student-profile-bio" maxLength={500} value={form.bio} onChange={(event) => changeField("bio", event.target.value)} placeholder={tr("Share a little about your interests on campus.")} /><span className="field__hint">{tr("{{count}}/500 characters", { count: form.bio.length })}</span></label>
      </div>

      <section className="student-profile-identity" aria-label={tr("Account identity")}>
        <div><span>{tr("CampusHub account ID")}</span><strong>{studentProfile.id}</strong></div>
        <div><span>{tr("Role")}</span><strong>{tr(studentProfile.role)}</strong></div>
        <p>{tr("Your account ID and role are managed by CampusHub and cannot be changed here.")}</p>
      </section>

      <div className="student-profile-form__footer"><p>{tr("Profile updates are saved to this browser's demo data.")}</p><div><Button variant="secondary" type="button" onClick={cancel}>{tr("Cancel")}</Button><Button type="submit" icon={<Save size={16} />}>{tr("Save changes")}</Button></div></div>
    </form>
  </ModuleLayout>;
}
