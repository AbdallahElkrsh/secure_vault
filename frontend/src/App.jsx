import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleGuard from "./components/RoleGuard";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import UploadDocument from "./pages/UploadDocument";
import VerifyDocument from "./pages/VerifyDocument";
import AdminPanel from "./pages/AdminPanel";
import TwoFactorAuth from "./pages/TwoFactorAuth";
import OAuthCallback from "./pages/OAuthCallback";
import ManagerPanel from "./pages/ManagerPanel";

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/2fa" element={<TwoFactorAuth />} />
          <Route path="/oauth/callback" element={<OAuthCallback />} />

          {/* Protected Routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute><Dashboard /></ProtectedRoute>
          } />
          <Route path="/upload" element={
            <ProtectedRoute><UploadDocument /></ProtectedRoute>
          } />
          <Route path="/verify" element={
            <ProtectedRoute><VerifyDocument /></ProtectedRoute>
          } />

          {/* Manager Only */}
          <Route path="/manager" element={
            <ProtectedRoute>
              <RoleGuard roles={["manager", "admin"]}>
                <ManagerPanel />
              </RoleGuard>
            </ProtectedRoute>
          } />
          {/* Admin Only */}
          <Route path="/admin" element={
            <ProtectedRoute>
              <RoleGuard roles={["admin"]}>
                <AdminPanel />
              </RoleGuard>
            </ProtectedRoute>
          } />

          {/* Default Redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>

        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          theme="dark"
          className="toast-container"
        />
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
