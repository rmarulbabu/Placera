import { useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider, useAuth } from "@/lib/store";
import { seedDatabase } from "@/lib/mockData";

import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import Signup from "@/pages/Signup";
import NotFound from "@/pages/NotFound";

import StudentDashboard from "@/pages/student/StudentDashboard";
import JobDetail from "@/pages/student/JobDetail";
import Applications from "@/pages/student/Applications";
import StudentProfile from "@/pages/student/StudentProfile";
import AiInsights from "@/pages/student/AiInsights";

import RecruiterDashboard from "@/pages/recruiter/RecruiterDashboard";
import PostJob from "@/pages/recruiter/PostJob";
import Applicants from "@/pages/recruiter/Applicants";

import AdminDashboard from "@/pages/admin/AdminDashboard";

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

function App() {
  useEffect(() => {
    seedDatabase();
    const saved = localStorage.getItem("placera_theme") || "light";
    if (saved === "dark") document.documentElement.classList.add("dark");
  }, []);

  return (
    <div className="App">
      <AuthProvider>
        <BrowserRouter>
          <Toaster position="top-right" richColors closeButton />
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Student */}
            <Route path="/jobs" element={<ProtectedRoute roles={["student"]}><StudentDashboard /></ProtectedRoute>} />
            <Route path="/jobs/:id" element={<ProtectedRoute roles={["student"]}><JobDetail /></ProtectedRoute>} />
            <Route path="/applications" element={<ProtectedRoute roles={["student"]}><Applications /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute roles={["student"]}><StudentProfile /></ProtectedRoute>} />
            <Route path="/ai" element={<ProtectedRoute roles={["student"]}><AiInsights /></ProtectedRoute>} />

            {/* Recruiter */}
            <Route path="/recruiter" element={<ProtectedRoute roles={["recruiter"]}><RecruiterDashboard /></ProtectedRoute>} />
            <Route path="/recruiter/post" element={<ProtectedRoute roles={["recruiter"]}><PostJob /></ProtectedRoute>} />
            <Route path="/recruiter/applicants/:jobId" element={<ProtectedRoute roles={["recruiter"]}><Applicants /></ProtectedRoute>} />

            {/* Admin */}
            <Route path="/admin" element={<ProtectedRoute roles={["admin"]}><AdminDashboard /></ProtectedRoute>} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </div>
  );
}

export default App;
