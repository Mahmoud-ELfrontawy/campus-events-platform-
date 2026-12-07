import { tr } from "../i18n";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { defaultAdminProfile, defaultOrganizerProfile, defaultStudentProfile, defaultStudentSettings, loadCampusHubData, saveCampusHubData, type AdminProfile, type CampusHubData, type OrganizerProfile } from "../services/localStorageService";
import { createPasswordCredential, getDemoAccounts, normalizeEmail, toCampusUser, verifyPassword } from "../services/authService";
import { getAvailableSeats, getConfirmedRegistrationCount, getEventRegistrations, registrationBelongsToUser } from "../services/registrationService";
import type { CampusEvent, CampusEventWithRegistrations, EventInput, EventRegistration } from "../types/event.types";
import type { CampusRequest, RequestInput, RequestStatus } from "../types/request.types";
import type { CampusUser, StudentProfile, StudentProfileInput, StudentSettings, StoredAccount } from "../types/student.types";
import { createId, createRequestId } from "../utils/ids";
import { eventHasEnded, isStudentRegistration } from "../utils/studentUtils";

export const DEMO_ORGANIZER_ID = "organizer-demo";
export const DEMO_ADMIN_ID = "admin-demo";
export const DEMO_ORGANIZER_NAME = "Campus Tech Club";
export const DEMO_ORGANIZER_EMAIL = "organizer@campus.test";

type ToastKind = "success" | "error" | "info";
type ToastMessage = { id: number; message: string; kind: ToastKind };
type ActionResult<T = undefined> = { success: boolean; message: string; value?: T };

interface CampusHubContextValue {
  events: CampusEventWithRegistrations[];
  registrations: EventRegistration[];
  requests: CampusRequest[];
  users: CampusUser[];
  currentUser: CampusUser | null;
  login: (email: string, password: string) => Promise<ActionResult<CampusUser>>;
  registerStudent: (input: { name: string; email: string; password: string }) => Promise<ActionResult<CampusUser>>;
  logout: () => void;
  organizerProfile: OrganizerProfile;
  updateOrganizerProfile: (profile: OrganizerProfile) => void;
  updateAdminProfile: (profile: AdminProfile) => void;
  studentProfile: StudentProfile;
  updateStudentProfile: (profile: StudentProfileInput) => void;
  studentSettings: StudentSettings;
  updateStudentSettings: (settings: StudentSettings) => void;
  createEvent: (input: EventInput) => CampusEvent;
  updateEvent: (id: string, changes: EventInput) => { success: boolean; message: string };
  setEventStatus: (id: string, status: CampusEvent["status"]) => { success: boolean; message: string };
  createRequest: (input: RequestInput) => CampusRequest;
  updateRequest: (id: string, changes: Partial<Pick<CampusRequest, "title" | "type" | "description" | "relatedEventId" | "attachments">>) => void;
  setRequestStatus: (id: string, status: RequestStatus) => void;
  addRequestNote: (id: string, content: string) => void;
  registerForEvent: (eventId: string) => ActionResult<EventRegistration>;
  cancelRegistration: (registrationId: string) => ActionResult;
  getEventRegistrations: (eventId: string) => EventRegistration[];
  getConfirmedRegistrationCount: (eventId: string) => number;
  getAvailableSeats: (eventId: string) => number;
  notify: (message: string, kind?: ToastKind) => void;
}

const CampusHubContext = createContext<CampusHubContextValue | null>(null);

function userFromData(data: CampusHubData, userId: string | null): CampusUser | null {
  if (!userId) return null;
  const account = data.accounts.find((item) => item.id === userId);
  if (account) return toCampusUser(account);
  const demoUser = getDemoAccounts(data.studentProfile ?? defaultStudentProfile, data.organizerProfile ?? defaultOrganizerProfile).find((item) => item.user.id === userId)?.user;
  if (!demoUser) return null;
  return demoUser.role === "Admin" ? { ...demoUser, ...(data.adminProfile ?? defaultAdminProfile) } : demoUser;
}

function studentProfileFromUser(user: CampusUser | null, data: CampusHubData): StudentProfile {
  if (!user || user.role !== "Student") return data.studentProfile ?? defaultStudentProfile;
  return {
    id: user.id,
    role: "Student",
    name: user.name,
    email: user.email,
    image: user.image ?? "",
    studentId: user.studentId ?? "",
    department: user.department ?? "",
    bio: user.bio ?? "",
  };
}

export function CampusHubProvider({ children }: { children: ReactNode }) {
  useTranslation();
  const [data, setData] = useState(loadCampusHubData);
  const dataRef = useRef(data);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const commitData = useCallback((update: (current: CampusHubData) => CampusHubData) => {
    const next = update(dataRef.current);
    dataRef.current = next;
    setData(next);
  }, []);
  const currentUser = useMemo(() => userFromData(data, data.currentUserId), [data]);
  const users = useMemo(() => {
    const demoUsers = getDemoAccounts(data.studentProfile ?? defaultStudentProfile, data.organizerProfile ?? defaultOrganizerProfile)
      .map(({ user }) => user.role === "Admin" ? { ...user, ...(data.adminProfile ?? defaultAdminProfile) } : user);
    const storedUsers = data.accounts.map(toCampusUser);
    const storedIds = new Set(storedUsers.map((user) => user.id));
    return [...demoUsers.filter((user) => !storedIds.has(user.id)), ...storedUsers];
  }, [data.accounts, data.studentProfile, data.organizerProfile, data.adminProfile]);
  const studentProfile = useMemo(() => studentProfileFromUser(currentUser, data), [currentUser, data]);
  const events = useMemo<CampusEventWithRegistrations[]>(() => data.events.map((event) => ({
    ...event,
    registrations: getEventRegistrations(data.registrations, event.id),
  })), [data.events, data.registrations]);

  useEffect(() => {
    const saved = saveCampusHubData(data);
    if (!saved) setToast({ id: Date.now(), kind: "error", message: "Browser storage is full. Changes may not persist after refresh." });
  }, [data]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = useCallback((message: string, kind: ToastKind = "success") => {
    setToast({ id: Date.now(), message, kind });
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<ActionResult<CampusUser>> => {
    const normalizedEmail = normalizeEmail(email);
    const latestData = dataRef.current;
    const demoAccount = getDemoAccounts(latestData.studentProfile ?? defaultStudentProfile, latestData.organizerProfile ?? defaultOrganizerProfile)
      .find((item) => normalizeEmail(item.user.email) === normalizedEmail);
    if (demoAccount) {
      if (password !== demoAccount.password) return { success: false, message: "Email or password is incorrect." };
      commitData((current) => ({ ...current, currentUserId: demoAccount.user.id }));
      return { success: true, message: "Signed in successfully.", value: demoAccount.user };
    }

    const account = latestData.accounts.find((item) => normalizeEmail(item.email) === normalizedEmail);
    try {
      if (!account || !(await verifyPassword(password, account.passwordSalt, account.passwordHash))) return { success: false, message: "Email or password is incorrect." };
    } catch {
      return { success: false, message: "Email or password is incorrect." };
    }
    const user = toCampusUser(account);
    commitData((current) => ({ ...current, currentUserId: account.id }));
    return { success: true, message: "Signed in successfully.", value: user };
  }, [commitData]);

  const registerStudent = useCallback(async ({ name, email, password }: { name: string; email: string; password: string }): Promise<ActionResult<CampusUser>> => {
    const cleanName = name.trim();
    const normalizedEmail = normalizeEmail(email);
    if (!cleanName || !normalizedEmail || !password) return { success: false, message: "Name, email and password are required." };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) return { success: false, message: "Enter a valid email address." };
    if (password.length < 8) return { success: false, message: "Choose a password with at least 8 characters." };
    const latestData = dataRef.current;
    const demoAccounts = getDemoAccounts(latestData.studentProfile ?? defaultStudentProfile, latestData.organizerProfile ?? defaultOrganizerProfile);
    if (demoAccounts.some((item) => normalizeEmail(item.user.email) === normalizedEmail) || latestData.accounts.some((item) => normalizeEmail(item.email) === normalizedEmail)) {
      return { success: false, message: "An account with this email already exists." };
    }

    try {
      const credential = await createPasswordCredential(password);
      const id = createId("student");
      const account: StoredAccount = {
        id,
        role: "Student",
        name: cleanName,
        email: normalizedEmail,
        image: "",
        studentId: `ST-${id.slice(-8).replaceAll("-", "").toUpperCase()}`,
        department: "",
        bio: "",
        ...credential,
      };
      const user = toCampusUser(account);
      let result: ActionResult<CampusUser> = { success: false, message: "An account with this email already exists." };
      commitData((current) => {
        const currentDemoAccounts = getDemoAccounts(current.studentProfile ?? defaultStudentProfile, current.organizerProfile ?? defaultOrganizerProfile);
        const duplicate = currentDemoAccounts.some((item) => normalizeEmail(item.user.email) === normalizedEmail) || current.accounts.some((item) => normalizeEmail(item.email) === normalizedEmail);
        if (duplicate) return current;
        result = { success: true, message: "Student account created.", value: user };
        return { ...current, accounts: [...current.accounts, account], currentUserId: account.id };
      });
      return result;
    } catch {
      return { success: false, message: "Your browser could not securely prepare this demo account. Try a modern browser." };
    }
  }, [commitData]);

  const logout = useCallback(() => {
    commitData((current) => ({ ...current, currentUserId: null }));
  }, [commitData]);

  const createEvent = useCallback((input: EventInput) => {
    const now = new Date().toISOString();
    const event: CampusEvent = {
      ...input,
      id: createId("event"),
      organizerId: DEMO_ORGANIZER_ID,
      organizerName: data.organizerProfile?.name ?? DEMO_ORGANIZER_NAME,
      organizerEmail: data.organizerProfile?.email ?? DEMO_ORGANIZER_EMAIL,
      createdAt: now,
      updatedAt: now,
    };
    commitData((current) => ({ ...current, events: [event, ...current.events] }));
    return event;
  }, [data.organizerProfile, commitData]);

  const updateEvent = useCallback((id: string, changes: EventInput) => {
    const event = data.events.find((item) => item.id === id);
    if (!event) return { success: false, message: "This event could not be found." };
    if (event.organizerId !== DEMO_ORGANIZER_ID) return { success: false, message: "You can only edit events owned by the demo organizer." };
    if (changes.capacity < getConfirmedRegistrationCount(data.registrations, id)) {
      return { success: false, message: "Capacity cannot be lower than the current confirmed registrations." };
    }
    commitData((current) => ({ ...current, events: current.events.map((item) => item.id === id ? { ...item, ...changes, id: item.id, updatedAt: new Date().toISOString() } : item) }));
    return { success: true, message: "Event changes saved." };
  }, [data.events, data.registrations, commitData]);

  const setEventStatus = useCallback((id: string, status: CampusEvent["status"]) => {
    const event = data.events.find((item) => item.id === id);
    const isAdmin = currentUser?.role === "Admin";
    const isOrganizerOwner = currentUser?.role === "Organizer" && event?.organizerId === DEMO_ORGANIZER_ID;
    if (!event || (!isAdmin && !isOrganizerOwner)) return { success: false, message: "This event is not available to this account." };
    if (isAdmin) {
      const permittedTransitions: Record<CampusEvent["status"], CampusEvent["status"][]> = {
        Draft: ["Published"],
        Published: ["Cancelled"],
        Cancelled: ["Draft"],
        Completed: [],
      };
      if (!permittedTransitions[event.status].includes(status)) return { success: false, message: "This status change is not permitted." };
      if (status === "Published" && eventHasEnded(event)) return { success: false, message: "Events that have already ended cannot be published." };
    } else if (status !== "Cancelled") {
      return { success: false, message: "Organizers can only cancel their own events here." };
    }
    const registrationAvailable = status === "Published" && event.status === "Draft"
      ? getAvailableSeats(event, data.registrations) > 0
      : status === "Published" && event.registrationAvailable;
    commitData((current) => ({ ...current, events: current.events.map((item) => item.id === id ? { ...item, status, registrationAvailable, updatedAt: new Date().toISOString() } : item) }));
    return { success: true, message: status === "Cancelled" ? "Event cancelled." : "Event status updated." };
  }, [currentUser?.role, data.events, data.registrations, commitData]);

  const updateOrganizerProfile = useCallback((profile: OrganizerProfile) => {
    if (currentUser?.role !== "Organizer") return;
    commitData((current) => ({ ...current, organizerProfile: profile }));
  }, [currentUser?.role, commitData]);

  const updateAdminProfile = useCallback((profile: AdminProfile) => {
    if (currentUser?.role !== "Admin") return;
    commitData((current) => ({
      ...current,
      adminProfile: current.currentUserId === "admin-demo" ? profile : current.adminProfile,
      accounts: current.accounts.map((account) => account.id === current.currentUserId ? { ...account, ...profile, role: account.role } : account),
    }));
  }, [currentUser, commitData]);

  const updateStudentProfile = useCallback((profile: StudentProfileInput) => {
    if (!currentUser || currentUser.role !== "Student") return;
    commitData((current) => {
      const previousProfile = studentProfileFromUser(userFromData(current, current.currentUserId), current);
      const nextProfile: StudentProfile = { ...profile, id: currentUser.id, role: "Student" };
      const registrations = current.registrations.map((registration) => isStudentRegistration(registration, previousProfile)
        ? { ...registration, studentName: nextProfile.name, email: nextProfile.email, studentId: nextProfile.studentId }
        : registration);
      if (currentUser.id === "student-demo") return { ...current, studentProfile: nextProfile, registrations };
      return {
        ...current,
        accounts: current.accounts.map((account) => account.id === currentUser.id ? { ...account, ...nextProfile, passwordHash: account.passwordHash, passwordSalt: account.passwordSalt } : account),
        registrations,
      };
    });
  }, [currentUser, commitData]);

  const updateStudentSettings = useCallback((settings: StudentSettings) => {
    if (currentUser?.role !== "Student") return;
    commitData((current) => ({ ...current, studentSettings: settings }));
  }, [currentUser?.role, commitData]);

  const createRequest = useCallback((input: RequestInput) => {
    const now = new Date().toISOString();
    const { initialNote, ...requestInput } = input;
    const organizer = data.organizerProfile ?? defaultOrganizerProfile;
    const request: CampusRequest = {
      ...requestInput,
      id: createRequestId(data.requests.map((item) => item.id)),
      submittedBy: organizer.name,
      submitterEmail: organizer.email,
      submitterId: DEMO_ORGANIZER_ID,
      notes: initialNote?.trim() ? [{ id: createId("note"), content: initialNote.trim(), authorId: DEMO_ORGANIZER_ID, authorName: organizer.name, createdAt: now }] : [],
      history: [{ id: createId("history"), action: "Request submitted", actorName: organizer.name, createdAt: now }],
      status: "Pending",
      createdAt: now,
      updatedAt: now,
    };
    commitData((current) => ({ ...current, requests: [request, ...current.requests] }));
    return request;
  }, [data.organizerProfile, data.requests, commitData]);

  const updateRequest: CampusHubContextValue["updateRequest"] = useCallback((id, changes) => {
    commitData((current) => ({
      ...current,
      requests: current.requests.map((request) => {
        if (request.id !== id) return request;
        const now = new Date().toISOString();
        return { ...request, ...changes, history: [...request.history, { id: createId("history"), action: "Request details updated", actorName: "Admin Team", createdAt: now }], updatedAt: now };
      }),
    }));
  }, [commitData]);

  const setRequestStatus = useCallback((id: string, status: RequestStatus) => {
    commitData((current) => ({
      ...current,
      requests: current.requests.map((request) => {
        if (request.id !== id) return request;
        const now = new Date().toISOString();
        return { ...request, status, history: [...request.history, { id: createId("history"), action: `Status changed from ${request.status} to ${status}`, actorName: "Admin Team", createdAt: now }], updatedAt: now };
      }),
    }));
  }, [commitData]);

  const addRequestNote = useCallback((id: string, content: string) => {
    const now = new Date().toISOString();
    const note = { id: createId("note"), content, authorId: DEMO_ADMIN_ID, authorName: "Admin Team", createdAt: now };
    commitData((current) => ({
      ...current,
      requests: current.requests.map((request) => request.id === id ? { ...request, notes: [...request.notes, note], history: [...request.history, { id: createId("history"), action: "Admin note added", actorName: note.authorName, createdAt: now }], updatedAt: now } : request),
    }));
  }, [commitData]);

  const registerForEvent = useCallback((eventId: string): ActionResult<EventRegistration> => {
    let result: ActionResult<EventRegistration> = { success: false, message: "Sign in with a student account to register." };
    commitData((current) => {
      const user = userFromData(current, current.currentUserId);
      if (!user || user.role !== "Student") return current;
      const event = current.events.find((item) => item.id === eventId);
      if (!event || event.status !== "Published") { result = { success: false, message: "This event is not available for registration." }; return current; }
      if (eventHasEnded(event)) { result = { success: false, message: "This event has already ended." }; return current; }
      if (!event.registrationAvailable) { result = { success: false, message: "Registration is currently closed." }; return current; }
      const existingRegistration = current.registrations.find((item) => item.eventId === eventId && registrationBelongsToUser(item, user));
      if (existingRegistration && existingRegistration.status !== "Cancelled") { result = { success: false, message: "You are already registered for this event." }; return current; }
      if (getAvailableSeats(event, current.registrations) <= 0) { result = { success: false, message: "This event is fully booked." }; return current; }
      const registeredAt = new Date().toISOString();
      if (existingRegistration) {
        const reactivated = { ...existingRegistration, registeredAt, status: "Confirmed" as const };
        result = { success: true, message: "Your registration is confirmed.", value: reactivated };
        return { ...current, registrations: current.registrations.map((item) => item.id === existingRegistration.id ? reactivated : item) };
      }
      const registration: EventRegistration = {
        id: createId("registration"),
        eventId,
        studentName: user.name,
        email: user.email,
        studentId: user.studentId ?? "",
        registeredAt,
        status: "Confirmed",
      };
      result = { success: true, message: "Your registration is confirmed.", value: registration };
      return { ...current, registrations: [...current.registrations, registration] };
    });
    return result;
  }, [commitData]);

  const cancelRegistration = useCallback((registrationId: string): ActionResult => {
    let result: ActionResult = { success: false, message: "Sign in with a student account to manage registrations." };
    commitData((current) => {
      const user = userFromData(current, current.currentUserId);
      if (!user || user.role !== "Student") return current;
      const registration = current.registrations.find((item) => item.id === registrationId);
      if (!registration || !isStudentRegistration(registration, user)) {
        result = { success: false, message: "This registration is not available to your account." };
        return current;
      }
      if (registration.status !== "Confirmed") {
        result = { success: false, message: "Only confirmed registrations can be cancelled." };
        return current;
      }
      result = { success: true, message: "Registration cancelled. The record remains in your history." };
      return { ...current, registrations: current.registrations.map((item) => item.id === registrationId ? { ...item, status: "Cancelled" } : item) };
    });
    return result;
  }, [commitData]);

  const getEventRegistrationList = useCallback((eventId: string) => getEventRegistrations(data.registrations, eventId), [data.registrations]);
  const getConfirmedCount = useCallback((eventId: string) => getConfirmedRegistrationCount(data.registrations, eventId), [data.registrations]);
  const getAvailableSeatCount = useCallback((eventId: string) => {
    const event = data.events.find((item) => item.id === eventId);
    return event ? getAvailableSeats(event, data.registrations) : 0;
  }, [data.events, data.registrations]);

  const value = useMemo<CampusHubContextValue>(() => ({
    events,
    registrations: data.registrations,
    requests: data.requests,
    users,
    currentUser,
    login,
    registerStudent,
    logout,
    organizerProfile: data.organizerProfile ?? defaultOrganizerProfile,
    updateOrganizerProfile,
    updateAdminProfile,
    studentProfile,
    updateStudentProfile,
    studentSettings: data.studentSettings ?? defaultStudentSettings,
    updateStudentSettings,
    createEvent,
    updateEvent,
    setEventStatus,
    createRequest,
    updateRequest,
    setRequestStatus,
    addRequestNote,
    registerForEvent,
    cancelRegistration,
    getEventRegistrations: getEventRegistrationList,
    getConfirmedRegistrationCount: getConfirmedCount,
    getAvailableSeats: getAvailableSeatCount,
    notify,
  }), [events, data.registrations, data.requests, data.currentUserId, data.accounts, data.organizerProfile, data.adminProfile, data.studentProfile, data.studentSettings, users, currentUser, studentProfile, login, registerStudent, logout, updateOrganizerProfile, updateAdminProfile, updateStudentProfile, updateStudentSettings, createEvent, updateEvent, setEventStatus, createRequest, updateRequest, setRequestStatus, addRequestNote, registerForEvent, cancelRegistration, getEventRegistrationList, getConfirmedCount, getAvailableSeatCount, notify]);

  return (
    <CampusHubContext.Provider value={value}>
      {children}
      {toast && <div role="status" aria-live="polite" className={`toast${toast.kind === "error" ? " toast--error" : toast.kind === "info" ? " toast--info" : ""}`}>{tr(toast.message)}</div>}
    </CampusHubContext.Provider>
  );
}

export function useCampusHub() {
  const context = useContext(CampusHubContext);
  if (!context) throw new Error("useCampusHub must be used inside CampusHubProvider.");
  return context;
}
