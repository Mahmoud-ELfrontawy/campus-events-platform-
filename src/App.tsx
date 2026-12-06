import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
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
import CreateEvent from "./features/organizer/pages/CreateEvent";
import EditEvent from "./features/organizer/pages/EditEvent";
import EventAttendees from "./features/organizer/pages/EventAttendees";
import AdminRequests from "./features/admin/pages/AdminRequests";
import RequestDetails from "./features/admin/pages/RequestDetails";
import CreateRequest from "./features/admin/pages/CreateRequest";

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
        <Route path="/organizer/events/create" element={<CreateEvent />} />
        <Route path="/organizer/events/:eventId/edit" element={<EditEvent />} />
        <Route path="/organizer/events/:eventId/attendees" element={<EventAttendees />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/my-registrations" element={<MyRegistrations />} />
        <Route path="/organizer" element={<Organizer />} />
        <Route path="/organizer/dashboard" element={<Organizer />} />
        <Route path="/organizer/events" element={<OrganizerMyEvents />} />
        <Route path="/organizer/profile" element={<OrganizerProfile />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/admin/requests/create" element={<CreateRequest />} />
        <Route path="/admin/requests/:requestId" element={<RequestDetails />} />
        <Route path="/admin/requests" element={<AdminRequests />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </>
  );
}
