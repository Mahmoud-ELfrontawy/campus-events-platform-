import { demoEvents, demoRegistrations, demoRequests } from "./demoData";
import type { CampusEvent, EventRegistration } from "../types/event.types";
import type { CampusRequest } from "../types/request.types";
import type { CampusUser, StoredAccount, StudentProfile, StudentSettings } from "../types/student.types";

export interface CampusHubData {
  events: CampusEvent[];
  registrations: EventRegistration[];
  requests: CampusRequest[];
  organizerProfile?: OrganizerProfile;
  adminProfile?: AdminProfile;
  studentProfile: StudentProfile;
  studentSettings: StudentSettings;
  accounts: StoredAccount[];
  currentUserId: string | null;
}

export interface AdminProfile {
  name: string;
  email: string;
  image: string;
}

export interface OrganizerProfile {
  name: string;
  email: string;
  image: string;
  department: string;
  bio: string;
}

export const defaultOrganizerProfile: OrganizerProfile = {
  name: "Campus Tech Club",
  email: "organizer@campus.test",
  image: "",
  department: "Student Activities",
  bio: "Bringing the campus community together through technology, learning, and collaboration.",
};

export const defaultAdminProfile: AdminProfile = {
  name: "Admin Team",
  email: "admin@campus.test",
  image: "",
};

export const defaultStudentProfile: StudentProfile = {
  id: "student-demo",
  role: "Student",
  name: "Demo Student",
  email: "student@campus.test",
  image: "",
  studentId: "ST-DEMO-001",
  department: "Computer Science",
  bio: "Exploring new ideas and opportunities across campus.",
};

export const defaultStudentSettings: StudentSettings = {
  registrationUpdates: true,
  eventReminders: true,
  eventRecommendations: false,
};

const STORAGE_KEY = "campushub-demo-data-v2";

export function loadCampusHubData(): CampusHubData {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed: unknown = JSON.parse(stored);
      if (isCampusHubData(parsed)) {
        const legacyEvents = parsed.events as Array<CampusEvent & { registrations?: EventRegistration[] }>;
        const embeddedRegistrations = legacyEvents.flatMap((event) => (event.registrations ?? []).map((registration) => ({ ...registration, eventId: registration.eventId || event.id })));
        const events = legacyEvents.map(({ registrations: _registrations, ...event }) => event);
        return {
          ...parsed,
          events,
          registrations: Array.isArray(parsed.registrations) ? parsed.registrations : embeddedRegistrations,
          organizerProfile: parsed.organizerProfile ?? defaultOrganizerProfile,
          adminProfile: parsed.adminProfile ?? defaultAdminProfile,
          studentProfile: parsed.studentProfile ?? defaultStudentProfile,
          studentSettings: parsed.studentSettings ?? defaultStudentSettings,
          accounts: Array.isArray(parsed.accounts) ? parsed.accounts : [],
          currentUserId: typeof parsed.currentUserId === "string" ? parsed.currentUserId : null,
        };
      }
    }
  } catch {
    // Use the sample data if local browser storage is unavailable or invalid.
  }

  return {
    events: demoEvents,
    registrations: demoRegistrations,
    requests: demoRequests,
    organizerProfile: defaultOrganizerProfile,
    adminProfile: defaultAdminProfile,
    studentProfile: defaultStudentProfile,
    studentSettings: defaultStudentSettings,
    accounts: [],
    currentUserId: null,
  };
}

export function saveCampusHubData(data: CampusHubData): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

function isCampusHubData(value: unknown): value is Partial<CampusHubData> & { events: Array<CampusEvent & { registrations?: EventRegistration[] }>; requests: CampusRequest[]; currentUser?: CampusUser | null } {
  if (!value || typeof value !== "object") return false;
  const data = value as Partial<CampusHubData>;
  return Array.isArray(data.events) && Array.isArray(data.requests);
}
