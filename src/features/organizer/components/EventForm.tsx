import { tr } from "../../../i18n";
import { useState, type ReactNode, type SyntheticEvent } from "react";
import { ImagePlus, Upload, X } from "lucide-react";
import Button from "../../../components/ui/Button";
import { EVENT_CATEGORIES, type EventInput, type EventStatus } from "../../../types/event.types";
import { validateEventInput } from "../../../utils/eventValidation";
import { MAX_IMAGE_SIZE, readFileAsDataUrl } from "../../../utils/fileUtils";
import { localDateString } from "../../../utils/dateUtils";

const emptyEvent: EventInput = {
  title: "",
  eventName: "",
  description: "",
  category: "",
  logo: "",
  coverImage: "",
  images: [],
  date: "",
  startTime: "",
  endTime: "",
  eventType: "Offline",
  location: "",
  meetingUrl: "",
  capacity: 50,
  registrationAvailable: true,
  status: "Draft",
};

interface EventFormProps {
  initialData?: EventInput;
  mode: "create" | "edit";
  minimumCapacity?: number;
  onSubmit: (input: EventInput, status: EventStatus) => Promise<void> | void;
  onCancel: () => void;
}

export default function EventForm({ initialData = emptyEvent, mode, minimumCapacity = 0, onSubmit, onCancel }: EventFormProps) {
  const [form, setForm] = useState<EventInput>({ ...emptyEvent, ...initialData });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [mediaError, setMediaError] = useState("");

  function update<K extends keyof EventInput>(key: K, value: EventInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function chooseImage(key: "logo" | "coverImage", file?: File) {
    setMediaError("");
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) return setMediaError("Choose a PNG, JPG, or WEBP image.");
    if (file.size > MAX_IMAGE_SIZE) return setMediaError("Each image must be 2 MB or smaller.");
    const existingDataSize = [form.logo, form.coverImage, ...form.images]
      .filter((_, index) => (key === "logo" ? index !== 0 : index !== 1))
      .reduce((sum, source) => sum + (source?.startsWith("data:") ? Math.floor(source.length * 0.75) : 0), 0);
    if (existingDataSize + file.size > 3 * 1024 * 1024) return setMediaError("Keep the event's locally stored images under 3 MB in total.");
    try {
      update(key, await readFileAsDataUrl(file));
    } catch {
      setMediaError("This image could not be previewed.");
    }
  }

  async function chooseGallery(files: FileList | null) {
    setMediaError("");
    if (!files?.length) return;
    const selected = Array.from(files);
    if (selected.some((file) => !["image/png", "image/jpeg", "image/webp"].includes(file.type))) return setMediaError("Choose PNG, JPG, or WEBP images only.");
    if (selected.some((file) => file.size > MAX_IMAGE_SIZE)) return setMediaError("Each image must be 2 MB or smaller.");
    const existingDataSize = [form.logo, form.coverImage, ...form.images].reduce((sum, source) => sum + (source?.startsWith("data:") ? Math.floor(source.length * 0.75) : 0), 0);
    const incomingSize = selected.reduce((sum, file) => sum + file.size, 0);
    if (existingDataSize + incomingSize > 3 * 1024 * 1024) return setMediaError("Keep the event's locally stored images under 3 MB in total.");
    try {
      const previews = await Promise.all(selected.map(readFileAsDataUrl));
      update("images", [...form.images, ...previews]);
    } catch {
      setMediaError("One or more images could not be previewed.");
    }
  }

  async function submit(event: SyntheticEvent, status: EventStatus) {
    event.preventDefault();
    const nextErrors = validateEventInput(form, minimumCapacity);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      document.getElementById(Object.keys(nextErrors)[0])?.focus();
      return;
    }
    if (!window.confirm(tr(status === "Published" ? mode === "create" ? "Publish this event as published?" : "Save this event as published?" : "Save this event as a draft?"))) return;
    setBusy(true);
    try {
      await onSubmit({ ...form, status }, status);
    } finally {
      setBusy(false);
    }
  }

  const fieldError = (field: keyof EventInput) => errors[field] && <span className="field__error">{tr(errors[field])}</span>;

  return (
    <form onSubmit={(event) => void submit(event, form.status)} className="form-stack" noValidate>
      <section className="form-section">
        <SectionHeading step="01" title={"Basic information"} description="Give students the key details they'll use to find your event." />
        <div className="form-grid">
          <label className="field">{tr("Event name")}{" "}<span className="field__required">*</span>
            <input id="eventName" className="field__control" maxLength={80} value={form.eventName} onChange={(e) => update("eventName", e.target.value)} placeholder={tr("e.g. Future Builders")} />
            <FieldError>{fieldError("eventName")}</FieldError>
          </label>
          <label className="field">{tr("Event title")}{" "}<span className="field__required">*</span>
            <input id="title" className="field__control" maxLength={100} value={form.title} onChange={(e) => update("title", e.target.value)} placeholder={tr("e.g. Future Builders Tech Summit")} />
            <FieldError>{fieldError("title")}</FieldError>
          </label>
          <label className="field">{tr("Category")}{" "}<span className="field__required">*</span>
            <select id="category" className="field__control" value={form.category} onChange={(e) => update("category", e.target.value)}>
              <option value="">{tr("Select a category")}</option>
              {EVENT_CATEGORIES.map((category) => <option key={category} value={category}>{tr(category)}</option>)}
            </select>
            <FieldError>{fieldError("category")}</FieldError>
          </label>
          <label className="field field--wide">{tr("Description")}{" "}<span className="field__required">*</span>
            <textarea id="description" className="field__control" maxLength={2000} value={form.description} onChange={(e) => update("description", e.target.value)} placeholder={tr("Share what students can expect from this event.")} />
            <div className="field__row"><FieldError>{fieldError("description")}</FieldError><span className="field__counter">{form.description.length}/2,000</span></div>
          </label>
        </div>
      </section>

      <section className="form-section">
        <SectionHeading step="02" title={"Event branding & media"} description="Images are previewed and stored in this browser for the demo." />
        <div className="upload-grid">
          <ImageField label="Event logo" value={form.logo} onChange={(file) => void chooseImage("logo", file)} onRemove={() => update("logo", "")} />
          <ImageField label="Cover image" value={form.coverImage} onChange={(file) => void chooseImage("coverImage", file)} onRemove={() => update("coverImage", "")} wide />
          <div className="upload-gallery">
            <label className="upload-gallery__title">{tr("Additional event photos")}</label>
            <div className="upload-gallery__items">
              {form.images.map((image, index) => (
                <div key={`${image.slice(0, 24)}-${index}`} className="upload-gallery__item">
                  <img src={image} alt={tr("Additional event photo {{index}}", { index: index + 1 })} />
                  <button type="button" aria-label={tr("Remove photo {{index}}", { index: index + 1 })} onClick={() => update("images", form.images.filter((_, itemIndex) => itemIndex !== index))} className="upload-gallery__remove"><X size={14} /></button>
                </div>
              ))}
              <label className="upload-gallery__target">
                <ImagePlus size={20} /><span>{tr("Add photos")}</span>
                <input type="file" accept="image/png,image/jpeg,image/webp" multiple className="sr-only" onChange={(e) => { void chooseGallery(e.target.files); e.currentTarget.value = ""; }} />
              </label>
            </div>
            <p className="upload-gallery__hint">{tr("PNG, JPG, or WEBP · up to 2 MB per image · 3 MB total local images")}</p>
          </div>
        </div>
        {mediaError && <p role="alert" className="field__error">{tr(mediaError)}</p>}
      </section>

      <section className="form-section">
        <SectionHeading step="03" title={"Date & time"} description="Choose when the event starts and finishes." />
        <div className="form-grid form-grid--three">
          <Field label="Event date" error={fieldError("date")}><input id="date" type="date" className="field__control" value={form.date} min={localDateString()} onChange={(e) => update("date", e.target.value)} /></Field>
          <Field label="Start time" error={fieldError("startTime")}><input id="startTime" type="time" className="field__control" value={form.startTime} onChange={(e) => update("startTime", e.target.value)} /></Field>
          <Field label="End time" error={fieldError("endTime")}><input id="endTime" type="time" className="field__control" value={form.endTime} onChange={(e) => update("endTime", e.target.value)} /></Field>
        </div>
      </section>

      <section className="form-section">
        <SectionHeading step="04" title={"Location & event type"} description="Show students where to join." />
        <div className="form-grid">
          <label className="field">{tr("Event type")}{" "}<select className="field__control" value={form.eventType} onChange={(e) => update("eventType", e.target.value as EventInput["eventType"])}><option value="Offline">{tr("Offline")}</option><option value="Online">{tr("Online")}</option></select>
          </label>
          {form.eventType === "Offline" ? (
            <label className="field">{tr("Location")}{" "}<span className="field__required">*</span><input id="location" className="field__control" maxLength={120} value={form.location ?? ""} onChange={(e) => update("location", e.target.value)} placeholder={tr("Building, room, or campus venue")} /><FieldError>{fieldError("location")}</FieldError></label>
          ) : (
            <label className="field">{tr("Online meeting URL")}{" "}<span className="field__required">*</span><input id="meetingUrl" type="url" className="field__control" value={form.meetingUrl ?? ""} onChange={(e) => update("meetingUrl", e.target.value)} placeholder="https://..." /><FieldError>{fieldError("meetingUrl")}</FieldError></label>
          )}
        </div>
      </section>

      <section className="form-section">
        <SectionHeading step="05" title={"Capacity & registration"} description="Set the seat limit and control whether registration is open." />
        <div className="form-grid">
          <Field label="Total capacity" error={fieldError("capacity")}><input id="capacity" type="number" min={Math.max(1, minimumCapacity)} step="1" className="field__control" value={form.capacity} onChange={(e) => update("capacity", Number(e.target.value))} /><p className="field__hint">{tr("Capacity includes confirmed and pending registrations. Current active registrations:")}{" "}{minimumCapacity}.</p></Field>
          <div>
            <span className="field">{tr("Registration availability")}</span>
            <label className="check-card">
              <input type="checkbox" checked={form.registrationAvailable} onChange={(e) => update("registrationAvailable", e.target.checked)} />
              <span><span className="check-card__title">{tr("Accept registrations")}</span><span className="check-card__description">{tr("Students can register while this is enabled and seats remain.")}</span></span>
            </label>
          </div>
        </div>
      </section>

      <div className="form-actions">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={busy}>{tr("Cancel")}</Button>
        <div className="form-actions__group">
          <Button type="button" variant="secondary" icon={<Upload size={16} />} disabled={busy} onClick={(event) => void submit(event, "Draft")}>
            {busy ? tr("Saving…") : tr("Save as Draft")}
          </Button>
          <Button type="button" disabled={busy} onClick={(event) => void submit(event, "Published")}>
            {busy ? tr("Saving…") : mode === "create" ? tr("Publish Event") : tr("Save Changes")}
          </Button>
        </div>
      </div>
    </form>
  );
}

function SectionHeading({ step, title, description }: { step: string; title: string; description: string }) {
  return <div className="form-section__heading"><span className="form-section__step">{step}</span><div><h2 className="form-section__title">{tr(title)}</h2><p className="form-section__description">{tr(description)}</p></div></div>;
}

function Field({ label, error, children }: { label: string; error?: ReactNode; children: ReactNode }) {
  const id = label === "Event date" ? "date" : label === "Start time" ? "startTime" : label === "End time" ? "endTime" : "capacity";
  return <div className="field"><label htmlFor={id}>{tr(label)} <span className="field__required">*</span></label>{children}{error}</div>;
}

function FieldError({ children }: { children: ReactNode }) {
  return children ? <>{children}</> : null;
}

function ImageField({ label, value, onChange, onRemove, wide = false }: { label: string; value?: string; onChange: (file?: File) => void; onRemove: () => void; wide?: boolean }) {
  return (
    <div className={`upload-field${wide ? " upload-field--wide" : ""}`}>
      <span className="upload-field__label">{tr(label)}</span>
      <label className="upload-field__target">
        {value ? <img src={value} alt={tr("{{label}} preview", { label: tr(label) })} className="upload-field__preview" /> : <><ImagePlus size={22} /><span>{tr("Upload")}{" "}{tr(label).toLowerCase()}</span><span className="upload-field__hint">{tr("PNG, JPG, WEBP · max 2 MB")}</span></>}
        <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => { onChange(e.target.files?.[0]); e.currentTarget.value = ""; }} />
      </label>
      {value && <button type="button" onClick={onRemove} className="upload-field__remove"><X size={14} /> {" "}{tr("Remove image")}</button>}
    </div>
  );
}
