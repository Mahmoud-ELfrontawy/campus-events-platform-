import { tr } from "../../../i18n";
import { useEffect, useRef } from "react";
import Button from "../../../components/ui/Button";
import type { CampusEventWithRegistrations, EventStatus } from "../../../types/event.types";

export default function EventModerationDialog({ event, status, onCancel, onConfirm }: {
  event: CampusEventWithRegistrations;
  status: EventStatus;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    dialogRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onCancel();
      if (event.key === "Tab") {
        const buttons = dialogRef.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)");
        if (!buttons?.length) return;
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onCancel]);

  const title = status === "Published" ? "Publish this event?" : status === "Cancelled" ? "Cancel this event?" : "Restore this event as a draft?";
  const description = status === "Published"
    ? "This draft will become visible to students. Confirmed registrations are preserved."
    : status === "Cancelled"
      ? "Students will no longer be able to register. The event and its registrations will remain saved."
      : "This cancelled event will return to draft status. Its registrations will remain saved.";

  return <div className="admin-dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel(); }}>
    <section ref={dialogRef} className="admin-dialog" role="dialog" aria-modal="true" aria-labelledby="event-moderation-title" aria-describedby="event-moderation-description">
      <span className={`admin-dialog__icon${status === "Cancelled" ? " admin-dialog__icon--danger" : ""}`} aria-hidden="true">{status === "Cancelled" ? "!" : "✓"}</span>
      <p className="admin-dialog__eyebrow">{tr("Event moderation")}</p>
      <h2 id="event-moderation-title">{tr(title)}</h2>
      <p className="admin-dialog__event-title">{tr(event.title)}</p>
      <p id="event-moderation-description" className="admin-dialog__description">{tr(description)}</p>
      <div className="admin-dialog__actions">
        <Button variant="secondary" onClick={onCancel}>{tr("Keep current status")}</Button>
        <Button variant={status === "Cancelled" ? "danger" : "primary"} onClick={onConfirm}>{tr(status === "Published" ? "Publish event" : status === "Cancelled" ? "Cancel event" : "Restore as draft")}</Button>
      </div>
    </section>
  </div>;
}
