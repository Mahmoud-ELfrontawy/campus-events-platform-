import type { CampusEvent, EventRegistration } from "../types/event.types";
import type { CampusUser } from "../types/student.types";

export interface RegistrationWithEvent {
  event: CampusEvent;
  registration: EventRegistration;
}

export function getEventRegistrations(registrations: EventRegistration[], eventId: string) {
  return registrations.filter((registration) => registration.eventId === eventId);
}

export function getStudentRegistrations(events: CampusEvent[], registrations: EventRegistration[], user: CampusUser | null): RegistrationWithEvent[] {
  if (!user || user.role !== "Student") return [];
  const registrationById = new Map(events.map((event) => [event.id, event]));
  return registrations.flatMap((registration) => {
    const event = registrationById.get(registration.eventId);
    return event && registrationBelongsToUser(registration, user) ? [{ event, registration }] : [];
  });
}

export function registrationBelongsToUser(registration: Pick<EventRegistration, "studentId" | "email">, user: CampusUser) {
  const matchesStudentId = Boolean(user.studentId && registration.studentId === user.studentId);
  const matchesEmail = registration.email.trim().toLowerCase() === user.email.trim().toLowerCase();
  return matchesStudentId || matchesEmail;
}

export function isStudentRegistered(registrations: EventRegistration[], eventId: string, user: CampusUser | null) {
  if (!user || user.role !== "Student") return false;
  return registrations.some((registration) => registration.eventId === eventId
    && (registration.status === "Confirmed" || registration.status === "Pending")
    && registrationBelongsToUser(registration, user));
}

export function getConfirmedRegistrationCount(registrations: EventRegistration[], eventId?: string) {
  return registrations.filter((registration) => registration.status === "Confirmed" && (!eventId || registration.eventId === eventId)).length;
}

export function getAvailableSeats(event: CampusEvent, registrations: EventRegistration[]) {
  return Math.max(0, event.capacity - getConfirmedRegistrationCount(registrations, event.id));
}
