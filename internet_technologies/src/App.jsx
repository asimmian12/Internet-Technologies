import { Routes, Route } from "react-router-dom";
import { SiteLayout, DashboardLayout } from "./components/Layouts.jsx";
// Import the page components used in this application.
import Home from "./pages/Home.jsx";
import Vendors from "./pages/Vendors.jsx";
import VendorProfile from "./pages/VendorProfile.jsx";
import MarketMap from "./pages/MarketMap.jsx";
import Events from "./pages/Events.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import { VisitorDashboard, StallholderDashboard, OrganiserDashboard } from "./pages/Dashboards.jsx";
import Application from "./pages/Application.jsx";
import Privacy from "./pages/Privacy.jsx";
import FAQ from "./pages/FAQ.jsx";

export default function App() {
  return (
    // Routes contains all the different page routes in the application.
    <Routes>
      {/* Public pages share the top navbar and footer through SiteLayout. */}
      <Route element={<SiteLayout />}>
        {/* Homepage displayed when the visitor opens the main URL. */}
        <Route path="/" element={<Home />} />

        {/* Page displaying all available market vendors. */}
        <Route path="/vendors" element={<Vendors />} />

        {/* Vendor profile page. The :id part is a dynamic URL parameter. */}
        <Route path="/vendors/:id" element={<VendorProfile />} />

        {/* Page displaying the market map and stall locations. */}
        <Route path="/map" element={<MarketMap />} />

        {/* Page displaying upcoming market events. */}
        <Route path="/events" element={<Events />} />

        {/* Page where vendors can submit an application. */}
        <Route path="/apply" element={<Application />} />

        {/* Page explaining how the application handles information. */}
        <Route path="/privacy" element={<Privacy />} />

        {/* Frequently asked questions page. */}
        <Route path="/faq" element={<FAQ />} />
      </Route>

      {/* Authentication pages render their own split layout instead of SiteLayout. */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Dashboard pages share the sidebar through DashboardLayout. */}
      <Route element={<DashboardLayout />}>
        {/* Dashboard for visitors using the market application. */}
        <Route path="/my-visit" element={<VisitorDashboard />} />

        {/* Dashboard for market stallholders. */}
        <Route path="/stallholder" element={<StallholderDashboard />} />

        {/* Dashboard for market organisers. */}
        <Route path="/organiser" element={<OrganiserDashboard />} />
      </Route>
    </Routes>
  );
}