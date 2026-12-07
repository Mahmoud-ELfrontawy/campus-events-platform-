// Page by Mahmoud Mohamed
import { tr } from "../../../i18n";
import { useState, type FormEvent } from "react";
import { ArrowLeft, CalendarDays, Check, Clock3, FileText, MapPin, MessageSquare, Pencil, Send, X } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import Button from "../../../components/ui/Button";
import EmptyState from "../../../components/ui/EmptyState";
import ModuleLayout from "../../../components/ModuleLayout";
import StatusBadge from "../../../components/ui/StatusBadge";
import { useCampusHub } from "../../../context/CampusHubContext";
import type { RequestStatus } from "../../../types/request.types";
import { formatDate, formatDateTime } from "../../../utils/dateUtils";
import RequestForm from "../components/RequestForm";
import { adminLinks } from "../adminLinks";

export default function RequestDetails() {
  const { requestId } = useParams<{ requestId: string }>();
  const { requests, events, updateRequest, setRequestStatus, addRequestNote, notify } = useCampusHub();
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState("");
  const request = requests.find((item) => item.id === requestId);
  const event = events.find((item) => item.id === request?.relatedEventId);

  if (!request) return <ModuleLayout title={"Request Details"} subtitle="Review the request and its history." links={adminLinks}><EmptyState title={"Request not found"} description="This request may have been removed from this browser." action={<Link className="text-link" to="/admin/requests">{tr("Back to requests")}</Link>} /></ModuleLayout>;
  const activeRequest = request;

  function changeStatus(status: RequestStatus) {
    if (!window.confirm(tr("Change request status to {{status}}?", { status: tr(status) }))) return;
    setRequestStatus(activeRequest.id, status);
    notify(`Request marked ${status.toLowerCase()}.`);
  }

  function saveChanges(input: Parameters<typeof updateRequest>[1]) {
    updateRequest(activeRequest.id, input);
    notify("Request information updated.");
    setEditing(false);
  }

  function saveNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!note.trim()) return;
    addRequestNote(activeRequest.id, note.trim());
    setNote("");
    notify("Note added to request history.");
  }

  return (
    <ModuleLayout title={"Request Details"} subtitle="Review the submission, record notes, and update its status." links={adminLinks}>
      <div className="request-detail-toolbar">
        <Link to="/admin/requests" className="back-link"><ArrowLeft size={16} /> {" "}{tr("Back to requests")}</Link>
        {!editing && <Button variant="secondary" icon={<Pencil size={15} />} onClick={() => setEditing(true)}>{tr("Edit request")}</Button>}
      </div>
      {editing ? <RequestForm mode="edit" events={events} initialData={request} onSubmit={saveChanges} onCancel={() => setEditing(false)} /> : <>
        <section className="request-detail-card">
          <div className="request-detail-card__top">
            <div><p className="request-detail-card__id">{request.id}</p><h2 className="request-detail-card__title">{tr(request.title)}</h2><div className="request-detail-card__badges"><StatusBadge status={request.status} /><span className="request-detail-card__type">{tr(request.type)}</span></div></div>
            <div className="request-detail-card__timestamps"><p>{tr("Submitted")}{" "}{formatDateTime(request.createdAt)}</p><p>{tr("Updated")}{" "}{formatDateTime(request.updatedAt)}</p></div>
          </div>
          <div className="request-info-grid"><Info label="Submitted by" value={tr(request.submittedBy)} /><Info label="Organizer email" value={request.submitterEmail} /><Info label="Organizer ID" value={request.submitterId} /><Info label="Request type" value={tr(request.type)} /></div>
        </section>

        <section className="request-detail-card"><h3 className="request-section__title">{tr("Request description")}</h3><p className="request-description">{tr(request.description)}</p></section>

        <section className="request-detail-card">
          <h3 className="request-section__title">{tr("Request history")}</h3>
          <ol className="request-history">{[...(request.history ?? [])].reverse().map((entry) => <li key={entry.id} className="request-history__entry"><span className="request-history__dot" /><p className="request-history__action">{translateHistoryAction(entry.action)}</p><p className="request-history__meta">{tr(entry.actorName)} · {formatDateTime(entry.createdAt)}</p></li>)}</ol>
        </section>

        {event && <section className="request-detail-card">
          <div className="request-related__heading"><h3 className="request-section__title">{tr("Related event")}</h3><Link to={`/events/${event.id}`} className="text-link">{tr("View event")}</Link></div>
          <p className="request-related__title">{tr(event.title)}</p>
          <div className="request-related__facts"><span className="request-related__fact"><CalendarDays size={14} />{formatDate(event.date)}</span><span className="request-related__fact"><Clock3 size={14} />{tr(event.eventType)}</span><span className="request-related__fact"><MapPin size={14} />{event.eventType === "Online" ? tr("Online") : tr(event.location ?? "")}</span><StatusBadge status={event.status} /></div>
        </section>}

        {request.attachments.length > 0 && <section className="request-detail-card"><h3 className="request-section__title">{tr("Attachments")}</h3><div className="request-attachments">{request.attachments.map((file) => <a key={file.id} href={file.url} target="_blank" rel="noreferrer" className="request-attachment">{file.type.startsWith("image/") ? <img src={file.url} alt={tr("Preview of {{name}}", { name: file.name })} className="request-attachment__preview" /> : <span className="request-attachment__icon"><FileText size={21} /></span>}<span className="request-attachment__meta"><span className="request-attachment__name">{file.name}</span><span className="request-attachment__type">{file.type.split("/").at(-1)?.toUpperCase()}</span></span></a>)}</div></section>}

        <section className="request-detail-card">
          <div className="request-notes__heading"><MessageSquare size={18} className="request-section__icon" /><h3 className="request-section__title">{tr("Additional notes")}</h3><span className="request-notes__count">{request.notes.length}</span></div>
          <form onSubmit={saveNote} className="request-notes__form"><label className="sr-only" htmlFor="admin-note">{tr("Add a note")}</label><input id="admin-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} className="field__control" placeholder={tr("Add an internal review note…")} /><Button type="submit" disabled={!note.trim()} icon={<Send size={15} />}>{tr("Add note")}</Button></form>
          {request.notes.length ? <ol className="request-notes__list">{[...request.notes].reverse().map((item) => <li key={item.id} className="request-note"><p className="request-note__content">{item.content}</p><p className="request-note__meta">{tr(item.authorName)} · {formatDateTime(item.createdAt)}</p></li>)}</ol> : <p className="request-notes__empty">{tr("No review notes yet.")}</p>}
        </section>

        <section className="request-detail-card"><h3 className="request-section__title">{tr("Admin actions")}</h3><p className="request-action-copy">{tr("Status changes are saved to this browser's demo data.")}</p><div className="request-action-row">
          <Button disabled={request.status === "Under Review"} variant="secondary" onClick={() => changeStatus("Under Review")} icon={<Clock3 size={15} />}>{tr("Mark under review")}</Button>
          <Button disabled={request.status === "Approved"} onClick={() => changeStatus("Approved")} icon={<Check size={15} />}>{tr("Approve")}</Button>
          <Button disabled={request.status === "Rejected"} variant="danger" onClick={() => changeStatus("Rejected")} icon={<X size={15} />}>{tr("Reject")}</Button>
        </div></section>
      </>}
    </ModuleLayout>
  );
}

function translateHistoryAction(action: string) {
  const statusChange = action.match(/^Status changed from (.+) to (.+)$/);
  if (statusChange) return tr("Status changed from {{previous}} to {{status}}", { previous: tr(statusChange[1]), status: tr(statusChange[2]) });
  return tr(action);
}

function Info({ label, value }: { label: string; value: string }) {
  return <div><p className="request-info__label">{tr(label)}</p><p className="request-info__value">{value}</p></div>;
}
