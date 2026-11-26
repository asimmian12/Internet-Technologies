import { Routes, Route } from "react-router-dom";
import { SiteLayout, DashboardLayout } from "./components/Layouts.jsx";
import Home from "./pages/Home.jsx";
import Vendors from "./pages/Vendors.jsx";
import VendorProfile from "./pages/VendorProfile.jsx";
import MarketMap from "./pages/MarketMap.jsx";
import Events from "./pages/Events.jsx";
import { Login, Register, ForgotPassword } from "./pages/Auth.jsx";
import { VisitorDashboard, StallholderDashboard, OrganiserDashboard } from "./pages/Dashboards.jsx";
import Application from "./pages/Application.jsx";
import Privacy from "./pages/Privacy.jsx";

export default function App() {
  return (
    <Routes>
      {/* Public pages share the top navbar and footer */}
      <Route element={<SiteLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/vendors" element={<Vendors />} />
        <Route path="/vendors/:id" element={<VendorProfile />} />
        <Route path="/map" element={<MarketMap />} />
        <Route path="/events" element={<Events />} />
        <Route path="/apply" element={<Application />} />
        <Route path="/privacy" element={<Privacy />} />
      </Route>

      {/* Auth pages render their own split layout */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Dashboards share the sidebar */}
      <Route element={<DashboardLayout />}>
        <Route path="/my-visit" element={<VisitorDashboard />} />
        <Route path="/stallholder" element={<StallholderDashboard />} />
        <Route path="/organiser" element={<OrganiserDashboard />} />
      </Route>
    </Routes>
  );
}
