import type { CampusEvent, CampusEventWithRegistrations, EventRegistration } from "../types/event.types";
import type { CampusUser } from "../types/student.types";
import { getConfirmedRegistrationCount, registrationBelongsToUser } from "../services/registrationService";

export function isStudentRegistration(registration: Pick<EventRegistration, "email" | "studentId">, profile: CampusUser) {
  return registrationBelongsToUser(registration, profile);
}

export function eventHasEnded(event: Pick<CampusEvent, "date" | "endTime" | "status">, now = new Date()) {
  if (event.status === "Cancelled") return false;
  if (event.status === "Completed") return true;
  const end = new Date(`${event.date}T${event.endTime || "23:59"}`);
  return !Number.isNaN(end.getTime()) && end.getTime() < now.getTime();
}

export function confirmedRegistrationCount(event: Pick<CampusEventWithRegistrations, "registrations">) {
  return getConfirmedRegistrationCount(event.registrations);
}
