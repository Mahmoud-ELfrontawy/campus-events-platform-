import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import Admin from "./pages/Admin";
import { Login, Register } from "./pages/AuthPages";
import EventDetails from "./pages/EventDetails";
import Events from "./pages/Events";
import Home from "./pages/Home";
import MyRegistrations from "./pages/MyRegistrations";
import NotFound from "./pages/NotFound";
import Organizer from "./pages/Organizer";
import OrganizerMyEvents from "./pages/OrganizerMyEvents";
import OrganizerProfile from "./pages/OrganizerProfile";
import RoleRoute from "./components/RoleRoute";
import StudentDashboard from "./features/student/pages/StudentDashboard";
import StudentProfilePage from "./features/student/pages/StudentProfile";
import StudentSettingsPage from "./features/student/pages/StudentSettings";
import CreateEvent from "./features/organizer/pages/CreateEvent";
import EditEvent from "./features/organizer/pages/EditEvent";
import EventAttendees from "./features/organizer/pages/EventAttendees";
import AdminRequests from "./features/admin/pages/AdminRequests";
import RequestDetails from "./features/admin/pages/RequestDetails";
import CreateRequest from "./features/admin/pages/CreateRequest";
import AdminEvents from "./features/admin/pages/AdminEvents";
import AdminProfile from "./features/admin/pages/AdminProfile";
import AdminEventDetails from "./features/admin/pages/AdminEventDetails";
import SettingsPage from "./pages/Settings";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/events" element={<Events />} />
        <Route path="/events/:id" element={<EventDetails />} />
        <Route path="/organizer/events/create" element={<RoleRoute role="Organizer"><CreateEvent /></RoleRoute>} />
        <Route path="/organizer/events/:eventId/edit" element={<RoleRoute role="Organizer"><EditEvent /></RoleRoute>} />
        <Route path="/organizer/events/:eventId/attendees" element={<RoleRoute role="Organizer"><EventAttendees /></RoleRoute>} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/my-registrations" element={<RoleRoute role="Student"><MyRegistrations /></RoleRoute>} />
        <Route path="/student/registrations" element={<RoleRoute role="Student"><MyRegistrations /></RoleRoute>} />
        <Route path="/student/dashboard" element={<RoleRoute role="Student"><StudentDashboard /></RoleRoute>} />
        <Route path="/student/events" element={<RoleRoute role="Student"><Events /></RoleRoute>} />
        <Route path="/student/events/:eventId" element={<RoleRoute role="Student"><EventDetails /></RoleRoute>} />
        <Route path="/student/profile" element={<RoleRoute role="Student"><StudentProfilePage /></RoleRoute>} />
        <Route path="/student/settings" element={<RoleRoute role="Student"><StudentSettingsPage /></RoleRoute>} />
        <Route path="/organizer" element={<RoleRoute role="Organizer"><Organizer /></RoleRoute>} />
        <Route path="/organizer/dashboard" element={<RoleRoute role="Organizer"><Organizer /></RoleRoute>} />
        <Route path="/organizer/events" element={<RoleRoute role="Organizer"><OrganizerMyEvents /></RoleRoute>} />
        <Route path="/organizer/profile" element={<RoleRoute role="Organizer"><OrganizerProfile /></RoleRoute>} />
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="/admin/dashboard" element={<RoleRoute role="Admin"><Admin /></RoleRoute>} />
        <Route path="/admin/requests/create" element={<RoleRoute role="Admin"><CreateRequest /></RoleRoute>} />
        <Route path="/admin/requests/:requestId" element={<RoleRoute role="Admin"><RequestDetails /></RoleRoute>} />
        <Route path="/admin/requests" element={<RoleRoute role="Admin"><AdminRequests /></RoleRoute>} />
        <Route path="/admin/events/:eventId" element={<RoleRoute role="Admin"><AdminEventDetails /></RoleRoute>} />
        <Route path="/admin/events" element={<RoleRoute role="Admin"><AdminEvents /></RoleRoute>} />
        <Route path="/admin/profile" element={<RoleRoute role="Admin"><AdminProfile /></RoleRoute>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </>
  );
}
