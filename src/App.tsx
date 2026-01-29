
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { RoleProvider } from "./contexts/RoleContext";
import { AuthProvider } from "./contexts/AuthContext";
import AuthRoute from "./components/layout/AuthRoute";

// Auth Pages
import Login from "./pages/auth/Login";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";

// Main Pages
import Index from "./pages/Index";
import Results from "./pages/Results";
import AiAssistant from "./pages/AiAssistant";
import Dashboard from "./pages/Dashboard";
import Courses from "./pages/Courses";
import CourseDetail from "./pages/CourseDetail";
import Assignments from "./pages/Assignments";
import Calendar from "./pages/Calendar";
import Tasks from "./pages/Tasks";
import Forums from "./pages/Forums";
import Messages from "./pages/Messages";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import Career from "./pages/Career";
import Attendance from "./pages/Attendance";
import Launchpad from "./pages/Launchpad";

// Admin Pages
import AdminUsers from "./pages/admin/Users";
import AdminSettings from "./pages/admin/Settings";

// Teacher Pages
import TeacherCourses from "./pages/teacher/Courses";
import TeacherAssignments from "./pages/teacher/Assignments";
import TeacherStudents from "./pages/teacher/Students";
import TeacherAttendance from "./pages/teacher/Attendance";
import GradeAssignment from "./pages/teacher/GradeAssignment";

import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <RoleProvider>
      <BrowserRouter>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <Routes>
              {/* Auth Routes - Unprotected */}
              <Route path="/auth/login" element={<Login />} />
              <Route path="/auth/forgot-password" element={<ForgotPassword />} />
              <Route path="/auth/reset-password" element={<ResetPassword />} />
              
              {/* Redirect root to login or dashboard */}
              <Route path="/" element={<Index />} />
              
              {/* Protected Routes */}
              <Route path="/dashboard" element={<AuthRoute><Dashboard /></AuthRoute>} />
              <Route path="/results" element={<AuthRoute><Results /></AuthRoute>} />
              <Route path="/ai-assistant" element={<AuthRoute><AiAssistant /></AuthRoute>} />
              <Route path="/profile" element={<AuthRoute><Profile /></AuthRoute>} />
              <Route path="/settings" element={<AuthRoute><Settings /></AuthRoute>} />
              <Route path="/calendar" element={<AuthRoute><Calendar /></AuthRoute>} />
              <Route path="/tasks" element={<AuthRoute><Tasks /></AuthRoute>} />
              <Route path="/messages" element={<AuthRoute><Messages /></AuthRoute>} />
              <Route path="/forums" element={<AuthRoute><Forums /></AuthRoute>} />
              <Route path="/career" element={<AuthRoute><Career /></AuthRoute>} />
              <Route path="/launchpad" element={<AuthRoute><Launchpad /></AuthRoute>} />
              
              {/* Student Routes */}
              <Route path="/courses" element={<AuthRoute><Courses /></AuthRoute>} />
              <Route path="/courses/:id" element={<AuthRoute><CourseDetail /></AuthRoute>} />
              <Route path="/assignments" element={<AuthRoute><Assignments /></AuthRoute>} />
              <Route path="/attendance" element={<AuthRoute><Attendance /></AuthRoute>} />
              
              {/* Admin Routes */}
              <Route path="/admin/users" element={<AuthRoute><AdminUsers /></AuthRoute>} />
              <Route path="/admin/settings" element={<AuthRoute><AdminSettings /></AuthRoute>} />
              
              {/* Teacher Routes */}
              <Route path="/teacher/courses" element={<AuthRoute><TeacherCourses /></AuthRoute>} />
              <Route path="/teacher/assignments" element={<AuthRoute><TeacherAssignments /></AuthRoute>} />
              <Route path="/teacher/assignments/:assignmentId/grade" element={<AuthRoute><GradeAssignment /></AuthRoute>} />
              <Route path="/teacher/students" element={<AuthRoute><TeacherStudents /></AuthRoute>} />
              <Route path="/teacher/attendance" element={<AuthRoute><TeacherAttendance /></AuthRoute>} />
              
              {/* Catch-all route for 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </TooltipProvider>
        </AuthProvider>
      </BrowserRouter>
    </RoleProvider>
  </QueryClientProvider>
);

export default App;
