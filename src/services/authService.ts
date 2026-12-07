import type { CampusUser, StoredAccount, StudentProfile } from "../types/student.types";
import type { OrganizerProfile } from "./localStorageService";

export const DEMO_CREDENTIALS = {
  student: { email: "student@campus.test", password: "student123" },
  organizer: { email: "organizer@campus.test", password: "organizer123" },
  admin: { email: "admin@campus.test", password: "admin123" },
} as const;

export interface DemoAccount {
  user: CampusUser;
  password: string;
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function getDemoAccounts(studentProfile: StudentProfile, organizerProfile: OrganizerProfile): DemoAccount[] {
  return [
    { user: { ...studentProfile, email: normalizeEmail(studentProfile.email) }, password: DEMO_CREDENTIALS.student.password },
    { user: { id: "organizer-demo", role: "Organizer", name: organizerProfile.name, email: normalizeEmail(organizerProfile.email), image: organizerProfile.image }, password: DEMO_CREDENTIALS.organizer.password },
    { user: { id: "admin-demo", role: "Admin", name: "Admin Team", email: DEMO_CREDENTIALS.admin.email }, password: DEMO_CREDENTIALS.admin.password },
  ];
}

export function toCampusUser(account: StoredAccount): CampusUser {
  const { passwordSalt: _salt, passwordHash: _hash, ...user } = account;
  return user;
}

export async function createPasswordCredential(password: string) {
  if (!globalThis.crypto?.subtle) throw new Error("Secure browser hashing is unavailable.");
  const saltBytes = crypto.getRandomValues(new Uint8Array(16));
  const salt = Array.from(saltBytes, (value) => value.toString(16).padStart(2, "0")).join("");
  const passwordHash = await digestPassword(password, salt);
  return { passwordSalt: salt, passwordHash };
}

export async function verifyPassword(password: string, salt: string, expectedHash: string) {
  if (!globalThis.crypto?.subtle) return false;
  const candidate = await digestPassword(password, salt);
  return candidate === expectedHash;
}

async function digestPassword(password: string, salt: string) {
  const input = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", input);
  return Array.from(new Uint8Array(digest), (value) => value.toString(16).padStart(2, "0")).join("");
}
