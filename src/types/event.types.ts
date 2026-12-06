export type EventStatus = "Draft" | "Published" | "Cancelled" | "Completed";
export type EventType = "Online" | "Offline";
export type RegistrationStatus = "Confirmed" | "Cancelled" | "Pending";

export interface CampusRegistration {
  id: string;
  studentName: string;
  email: string;
  studentId: string;
  registeredAt: string;
  status: RegistrationStatus;
}

export interface CampusEvent {
  id: string;
  title: string;
  eventName: string;
  description: string;
  category: string;
  logo?: string;
  coverImage?: string;
  images: string[];
  date: string;
  startTime: string;
  endTime: string;
  eventType: EventType;
  location?: string;
  meetingUrl?: string;
  capacity: number;
  registrationAvailable: boolean;
  registrations: CampusRegistration[];
  status: EventStatus;
  organizerId: string;
  organizerName: string;
  organizerEmail: string;
  createdAt: string;
  updatedAt: string;
}

export type EventInput = Omit<
  CampusEvent,
  | "id"
  | "registrations"
  | "organizerId"
  | "organizerName"
  | "organizerEmail"
  | "createdAt"
  | "updatedAt"
>;

export const EVENT_CATEGORIES = [
  "Technology",
  "Business",
  "Career",
  "Education",
  "Arts & Culture",
  "Sports",
  "Volunteering",
  "Science",
  "Other",
] as const;
