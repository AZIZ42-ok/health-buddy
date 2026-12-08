import { Routes, Route, Navigate } from "react-router-dom";

import Signup from "../pages/Signup";
import Login from "../pages/Login";
import ForgotPassword from "../pages/ForgotPassword";
import ResetPassword from "../pages/ResetPassword";
import Dashboard from "../pages/Dashboard";
import Landing from "../pages/Landing";
import Portal from "../pages/Portal";
import AboutUs from "../pages/aboutUs";
import Settings from "../pages/settings";
import VerifyEmail from "../pages/VerifyEmail";

import { getAuthItem } from "../auth";

function ProtectedSettings() {
  const isLoggedIn = !!getAuthItem("token");

  return isLoggedIn ? (
    <Settings />
  ) : (
    <Navigate to="/login" replace />
  );
}

function AppRoutes() {
  

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/landing" replace />} />
      <Route path="/landing" element={<Landing />} />
      <Route path="/portal" element={<Portal />} />

      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/verify-email" element={<VerifyEmail />} />

      {/* Public health guidance dashboard */}
      <Route path="/dashboard" element={<Dashboard />} />

      {/* Protected pages */}
     <Route
  path="/settings"
  element={<ProtectedSettings />}
/>
      <Route path="/about" element={<AboutUs />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;