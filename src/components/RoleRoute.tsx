import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import type { CampusRole } from "../types/student.types";
import { useCampusHub } from "../context/CampusHubContext";

const roleHome: Record<CampusRole, string> = {
  Student: "/student/dashboard",
  Organizer: "/organizer/dashboard",
  Admin: "/admin",
};

export default function RoleRoute({ role, children }: { role: CampusRole; children: ReactNode }) {
  const { currentUser } = useCampusHub();
  const location = useLocation();

  if (!currentUser) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (currentUser.role !== role) return <Navigate to={roleHome[currentUser.role]} replace />;
  return children;
}
