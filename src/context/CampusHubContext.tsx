import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { defaultOrganizerProfile, loadCampusHubData, saveCampusHubData, type OrganizerProfile } from "../services/localStorageService";
import type { CampusEvent, EventInput } from "../types/event.types";
import type { CampusRequest, RequestInput, RequestStatus } from "../types/request.types";
import { createId, createRequestId } from "../utils/ids";

export const DEMO_ORGANIZER_ID = "organizer-demo";
export const DEMO_ADMIN_ID = "admin-demo";
export const DEMO_ORGANIZER_NAME = "Campus Tech Club";
export const DEMO_ORGANIZER_EMAIL = "organizer@campus.test";

type ToastKind = "success" | "error" | "info";
type ToastMessage = { id: number; message: string; kind: ToastKind };

interface CampusHubContextValue {
  events: CampusEvent[];
  requests: CampusRequest[];
  organizerProfile: OrganizerProfile;
  updateOrganizerProfile: (profile: OrganizerProfile) => void;
  createEvent: (input: EventInput) => CampusEvent;
  updateEvent: (id: string, changes: EventInput) => { success: boolean; message: string };
  setEventStatus: (id: string, status: CampusEvent["status"]) => { success: boolean; message: string };
  createRequest: (input: RequestInput) => CampusRequest;
  updateRequest: (id: string, changes: Partial<Pick<CampusRequest, "title" | "type" | "description" | "relatedEventId" | "attachments">>) => void;
  setRequestStatus: (id: string, status: RequestStatus) => void;
  addRequestNote: (id: string, content: string) => void;
  registerForEvent: (eventId: string) => { success: boolean; message: string };
  notify: (message: string, kind?: ToastKind) => void;
}

const CampusHubContext = createContext<CampusHubContextValue | null>(null);

export function CampusHubProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState(loadCampusHubData);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    const saved = saveCampusHubData(data);
    if (!saved) {
      setToast({ id: Date.now(), kind: "error", message: "Browser storage is full. Changes may not persist after refresh." });
    }
  }, [data]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = useCallback((message: string, kind: ToastKind = "success") => {
    setToast({ id: Date.now(), message, kind });
  }, []);

  const createEvent = useCallback((input: EventInput) => {
    const now = new Date().toISOString();
    const event: CampusEvent = {
      ...input,
      id: createId("event"),
      registrations: [],
      organizerId: DEMO_ORGANIZER_ID,
      organizerName: data.organizerProfile?.name ?? DEMO_ORGANIZER_NAME,
      organizerEmail: data.organizerProfile?.email ?? DEMO_ORGANIZER_EMAIL,
      createdAt: now,
      updatedAt: now,
    };
    setData((current) => ({ ...current, events: [event, ...current.events] }));
    return event;
  }, [data.organizerProfile]);

  const updateEvent = useCallback((id: string, changes: EventInput) => {
    const event = data.events.find((item) => item.id === id);
    if (!event) return { success: false, message: "This event could not be found." };
    if (event.organizerId !== DEMO_ORGANIZER_ID) return { success: false, message: "You can only edit events owned by the demo organizer." };
    if (changes.capacity < event.registrations.filter((item) => item.status !== "Cancelled").length) {
      return { success: false, message: "Capacity cannot be lower than the current confirmed and pending registrations." };
    }
    setData((current) => ({
      ...current,
      events: current.events.map((item) => item.id === id ? { ...item, ...changes, id: item.id, registrations: item.registrations, updatedAt: new Date().toISOString() } : item),
    }));
    return { success: true, message: "Event changes saved." };
  }, [data.events]);

  const setEventStatus = useCallback((id: string, status: CampusEvent["status"]) => {
    const event = data.events.find((item) => item.id === id);
    if (!event || event.organizerId !== DEMO_ORGANIZER_ID) return { success: false, message: "This event is not available to this organizer." };
    setData((current) => ({ ...current, events: current.events.map((item) => item.id === id ? { ...item, status, registrationAvailable: status === "Published" ? item.registrationAvailable : false, updatedAt: new Date().toISOString() } : item) }));
    return { success: true, message: status === "Cancelled" ? "Event cancelled." : "Event status updated." };
  }, [data.events]);

  const updateOrganizerProfile = useCallback((profile: OrganizerProfile) => {
    setData((current) => ({ ...current, organizerProfile: profile }));
  }, []);

  const createRequest = useCallback((input: RequestInput) => {
    const now = new Date().toISOString();
    const { initialNote, ...requestInput } = input;
    const request: CampusRequest = {
      ...requestInput,
      id: createRequestId(data.requests.map((item) => item.id)),
      submittedBy: DEMO_ORGANIZER_NAME,
      submitterEmail: DEMO_ORGANIZER_EMAIL,
      submitterId: DEMO_ORGANIZER_ID,
      notes: initialNote?.trim() ? [{ id: createId("note"), content: initialNote.trim(), authorId: DEMO_ORGANIZER_ID, authorName: DEMO_ORGANIZER_NAME, createdAt: now }] : [],
      history: [{ id: createId("history"), action: "Request submitted", actorName: DEMO_ORGANIZER_NAME, createdAt: now }],
      status: "Pending",
      createdAt: now,
      updatedAt: now,
    };
    setData((current) => ({ ...current, requests: [request, ...current.requests] }));
    return request;
  }, [data.requests]);

  const updateRequest: CampusHubContextValue["updateRequest"] = useCallback((id, changes) => {
    setData((current) => ({
      ...current,
      requests: current.requests.map((request) => {
        if (request.id !== id) return request;
        const now = new Date().toISOString();
        return { ...request, ...changes, history: [...request.history, { id: createId("history"), action: "Request details updated", actorName: "Admin Team", createdAt: now }], updatedAt: now };
      }),
    }));
  }, []);

  const setRequestStatus = useCallback((id: string, status: RequestStatus) => {
    setData((current) => ({
      ...current,
      requests: current.requests.map((request) => {
        if (request.id !== id) return request;
        const now = new Date().toISOString();
        return { ...request, status, history: [...request.history, { id: createId("history"), action: `Status changed from ${request.status} to ${status}`, actorName: "Admin Team", createdAt: now }], updatedAt: now };
      }),
    }));
  }, []);

  const addRequestNote = useCallback((id: string, content: string) => {
    const note = {
      id: createId("note"),
      content,
      authorId: DEMO_ADMIN_ID,
      authorName: "Admin Team",
      createdAt: new Date().toISOString(),
    };
    setData((current) => ({
      ...current,
      requests: current.requests.map((request) => request.id === id ? { ...request, notes: [...request.notes, note], history: [...request.history, { id: createId("history"), action: "Admin note added", actorName: note.authorName, createdAt: note.createdAt }], updatedAt: note.createdAt } : request),
    }));
  }, []);

  const registerForEvent = useCallback((eventId: string) => {
    const event = data.events.find((item) => item.id === eventId);
    if (!event || event.status !== "Published") return { success: false, message: "This event is not available for registration." };
    if (!event.registrationAvailable) return { success: false, message: "Registration is currently closed." };
    if (event.registrations.some((item) => item.email === "student@campus.test" && item.status !== "Cancelled")) return { success: false, message: "You are already registered for this event." };
    if (event.registrations.filter((item) => item.status !== "Cancelled").length >= event.capacity) return { success: false, message: "This event is fully booked." };
    const registration = {
      id: createId("registration"),
      studentName: "Demo Student",
      email: "student@campus.test",
      studentId: "ST-DEMO-001",
      registeredAt: new Date().toISOString(),
      status: "Confirmed" as const,
    };
    setData((current) => ({
      ...current,
      events: current.events.map((item) => item.id === eventId ? { ...item, registrations: [...item.registrations, registration], updatedAt: registration.registeredAt } : item),
    }));
    return { success: true, message: "Your demo registration is confirmed." };
  }, [data.events]);

  const value = useMemo<CampusHubContextValue>(() => ({
    events: data.events,
    requests: data.requests,
    organizerProfile: data.organizerProfile ?? defaultOrganizerProfile,
    updateOrganizerProfile,
    createEvent,
    updateEvent,
    setEventStatus,
    createRequest,
    updateRequest,
    setRequestStatus,
    addRequestNote,
    registerForEvent,
    notify,
  }), [data.events, data.requests, data.organizerProfile, createEvent, updateEvent, setEventStatus, updateOrganizerProfile, createRequest, updateRequest, setRequestStatus, addRequestNote, registerForEvent, notify]);

  return (
    <CampusHubContext.Provider value={value}>
      {children}
      {toast && (
        <div role="status" aria-live="polite" className={`toast${toast.kind === "error" ? " toast--error" : toast.kind === "info" ? " toast--info" : ""}`}>
          {toast.message}
        </div>
      )}
    </CampusHubContext.Provider>
  );
}

export function useCampusHub() {
  const context = useContext(CampusHubContext);
  if (!context) throw new Error("useCampusHub must be used inside CampusHubProvider.");
  return context;
}
