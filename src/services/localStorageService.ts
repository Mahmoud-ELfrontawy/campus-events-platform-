import { demoEvents, demoRequests } from "./demoData";
import type { CampusEvent } from "../types/event.types";
import type { CampusRequest } from "../types/request.types";

export interface CampusHubData {
  events: CampusEvent[];
  requests: CampusRequest[];
  organizerProfile?: OrganizerProfile;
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

const STORAGE_KEY = "campushub-demo-data-v2";

export function loadCampusHubData(): CampusHubData {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed: unknown = JSON.parse(stored);
      if (isCampusHubData(parsed)) return parsed;
    }
  } catch {
    // Use the sample data if local browser storage is unavailable or invalid.
  }

  return { events: demoEvents, requests: demoRequests, organizerProfile: defaultOrganizerProfile };
}

export function saveCampusHubData(data: CampusHubData): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

function isCampusHubData(value: unknown): value is CampusHubData {
  if (!value || typeof value !== "object") return false;
  const data = value as Partial<CampusHubData>;
  return Array.isArray(data.events) && Array.isArray(data.requests);
}
