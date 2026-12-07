import { tr } from "../../../i18n";
import { useState, type FormEvent, type ReactNode } from "react";
import { FileText, Paperclip, X } from "lucide-react";
import Button from "../../../components/ui/Button";
import type { CampusEvent } from "../../../types/event.types";
import { REQUEST_TYPES, type CampusRequest, type RequestInput, type RequestType } from "../../../types/request.types";
import { MAX_ATTACHMENT_SIZE, readFiles } from "../../../utils/fileUtils";
import { validateRequestInput } from "../../../utils/requestValidation";
import { createId } from "../../../utils/ids";

const emptyInput: RequestInput = { title: "", type: "Event Approval", description: "", relatedEventId: "", attachments: [], initialNote: "" };

interface RequestFormProps {
  events: CampusEvent[];
  initialData?: Pick<CampusRequest, "title" | "type" | "description" | "relatedEventId" | "attachments">;
  mode: "create" | "edit";
  onSubmit: (input: RequestInput) => Promise<void> | void;
  onCancel: () => void;
}

export default function RequestForm({ events, initialData = emptyInput, mode, onSubmit, onCancel }: RequestFormProps) {
  const [form, setForm] = useState<RequestInput>({ ...emptyInput, ...initialData });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [fileError, setFileError] = useState("");
  const [busy, setBusy] = useState(false);

  async function addAttachments(files: FileList | null) {
    setFileError("");
    if (!files?.length) return;
    const selected = Array.from(files);
    const accepted = selected.every((file) => file.type.startsWith("image/") || ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"].includes(file.type));
    if (!accepted) return setFileError("Attach images, PDF, DOC, or DOCX files only.");
    if (selected.some((file) => file.size > MAX_ATTACHMENT_SIZE)) return setFileError("Each attachment must be 3 MB or smaller.");
    const existingSize = form.attachments.reduce((sum, file) => sum + (file.url.startsWith("data:") ? Math.floor(file.url.length * 0.75) : 0), 0);
    if (existingSize + selected.reduce((sum, file) => sum + file.size, 0) > 3 * 1024 * 1024) return setFileError("Keep locally stored attachments under 3 MB in total.");
    try {
      const previews = await readFiles(selected);
      setForm((current) => ({ ...current, attachments: [...current.attachments, ...previews.map((file) => ({ id: createId("attachment"), ...file }))] }));
    } catch {
      setFileError("One or more files could not be previewed.");
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateRequestInput(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      document.getElementById(Object.keys(nextErrors)[0])?.focus();
      return;
    }
    if (mode === "edit" && !window.confirm(tr("Save these request changes?"))) return;
    setBusy(true);
    try {
      if (mode === "edit") {
        const changes = { ...form };
        delete changes.initialNote;
        await onSubmit(changes);
      } else {
        await onSubmit(form);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="request-form" noValidate>
      <div className="form-grid">
        <Field label="Request title" id="title" error={errors.title}>
          <input id="title" className="field__control" maxLength={120} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder={tr("What do you need reviewed?")} />
        </Field>
        <Field label="Request type" id="type" error={errors.type}>
          <select id="type" className="field__control" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as RequestType })}>
            {REQUEST_TYPES.map((type) => <option key={type} value={type}>{tr(type)}</option>)}
          </select>
        </Field>
        <label className="field field--wide">{tr("Related event")}{" "}<span className="field__optional">{tr("(optional)")}</span>
          <select className="field__control" value={form.relatedEventId ?? ""} onChange={(e) => setForm({ ...form, relatedEventId: e.target.value || undefined })}>
            <option value="">{tr("No related event")}</option>
            {events.map((event) => <option key={event.id} value={event.id}>{tr(event.title)}</option>)}
          </select>
        </label>
        <Field label="Description" id="description" error={errors.description} wide>
          <textarea id="description" className="field__control" maxLength={3000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder={tr("Include the details the reviewer needs.")} />
          <p className="field__counter">{form.description.length}/3,000</p>
        </Field>
        {mode === "create" && <label className="field field--wide">{tr("Additional note")}{" "}<span className="field__optional">{tr("(optional)")}</span>
          <textarea className="field__control field__control--compact-textarea" maxLength={1000} value={form.initialNote ?? ""} onChange={(e) => setForm({ ...form, initialNote: e.target.value })} placeholder={tr("Add context for the review team, if needed.")} />
          <span className="field__counter">{(form.initialNote ?? "").length}/1,000</span>
        </label>}
      </div>

      <section className="attachment-section">
        <div className="attachment-section__title"><Paperclip size={16} /> {" "}{tr("Attachments")}{" "}<span className="field__optional">{tr("(optional)")}</span></div>
        <label className="attachment-upload">
          <FileText size={22} />
          <span className="attachment-upload__title">{tr("Choose files")}</span>
          <span className="attachment-upload__hint">{tr("Images, PDF, DOC, or DOCX · max 3 MB each · browser preview only")}</span>
          <input type="file" multiple accept="image/*,.pdf,.doc,.docx" className="sr-only" onChange={(e) => { void addAttachments(e.target.files); e.currentTarget.value = ""; }} />
        </label>
        {fileError && <p role="alert" className="field__error">{tr(fileError)}</p>}
        {form.attachments.length > 0 && <ul className="attachment-list">
          {form.attachments.map((attachment) => <li key={attachment.id} className="attachment-list__item">
            {attachment.type.startsWith("image/") ? <img src={attachment.url} alt={tr("Preview of {{name}}", { name: attachment.name })} className="attachment-list__preview" /> : <FileText size={20} />}
            <a className="attachment-list__name" href={attachment.url} target="_blank" rel="noreferrer">{attachment.name}</a>
            <span className="attachment-list__type">{attachment.type.split("/").at(-1)?.toUpperCase()}</span>
            <button type="button" onClick={() => setForm({ ...form, attachments: form.attachments.filter((item) => item.id !== attachment.id) })} aria-label={tr("Remove {{name}}", { name: attachment.name })} className="attachment-list__remove"><X size={16} /></button>
          </li>)}
        </ul>}
      </section>

      <div className="form-actions request-form__actions">
        <Button type="button" variant="secondary" disabled={busy} onClick={onCancel}>{tr("Cancel")}</Button>
        <Button type="submit" disabled={busy}>{busy ? tr("Saving…") : mode === "create" ? tr("Submit Request") : tr("Save Request Changes")}</Button>
      </div>
    </form>
  );
}

function Field({ label, id, error, children, wide = false }: { label: string; id: string; error?: string; children: ReactNode; wide?: boolean }) {
  return <div className={`field${wide ? " field--wide" : ""}`}><label htmlFor={id}>{tr(label)}</label>{children}{error && <span role="alert" className="field__error">{tr(error)}</span>}</div>;
}
