export type CampusRole = "Student" | "Organizer" | "Admin";

export interface CampusUser {
  id: string;
  role: CampusRole;
  name: string;
  email: string;
  image?: string;
  studentId?: string;
  department?: string;
  bio?: string;
}

export interface StudentProfile extends CampusUser {
  role: "Student";
  image: string;
  studentId: string;
  department: string;
  bio: string;
}

export interface StoredAccount extends CampusUser {
  passwordSalt: string;
  passwordHash: string;
}

export type StudentProfileInput = Omit<StudentProfile, "id" | "role">;

export interface StudentSettings {
  registrationUpdates: boolean;
  eventReminders: boolean;
  eventRecommendations: boolean;
}
