import { demoEvents, demoRequests } from "./demoData";
import type { CampusEvent } from "../types/event.types";
import type { CampusRequest } from "../types/request.types";

export interface CampusHubData {
  events: CampusEvent[];
  requests: CampusRequest[];
}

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

  return { events: demoEvents, requests: demoRequests };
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
