import React, { useEffect, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

import Login from './accounts/Login';
import Register from './accounts/Signup';
import ForgotPassword from './accounts/ForgotPassword';
import VerifyOtp from './accounts/VerifyOtp';
import Profile from './core/MyProfile';
import Attendance from './academics/AttendanceStudent';
import Timetable from './academics/Timetable';
import StudyHub from './studyhub/StudentHub';
import Marks from './academics/InternalMarksStudent';
import PdfViewer from './studyhub/PdfViewer';
import AiChat from './studyhub/AiChat';
import Calendar from './academics/Calendar';
import TimetableEmpty from './academics/TimetableEmpty';
import Management from './academics/Management';
import HomeLanding from './pages/Home';
import AttendanceAdmin from './academics/AttendanceAdmin';
import TimetableManagement from './academics/TimetableManagement';
import InternalMarksStudent from './academics/InternalMarksStudent';
import InternalMarksAdmin from './academics/InternalMarksAdmin';
import AdminUpload from './studyhub/AdminUpload';
import ImportAttendance from './academics/ImportAttendance';
import AnonymousComplaints from './dashboard/AnonymousComplaints';

function LogoutRoute() {
  const { logout } = useContext(AuthContext);
  useEffect(() => {
    logout();
  }, [logout]);
  return <Navigate to="/login" replace />;
}

function DashboardRouter() {
  const { user } = useContext(AuthContext);
  if (!user) return null; // Await async context pipeline hydration

  const formattedRole = (user.role || '').toLowerCase();

  if (formattedRole === 'admin' || user.is_staff || user.is_superuser) {
    return <AdminDashboard user={user} />;
  }

  if (formattedRole === 'student') {
    return <StudentDashboard student={{ student_name: user.first_name || user.username }} />;
  }

  return <VisitorDashboard user={user} />;
}

import Footer from './components/Footer';
import Home from './pages/Home';
import Navbar from './pages/Placeholder';
import Placeholder from './pages/Placeholder';
import AttendanceStudent from './academics/AttendanceStudent';
import ResetPassword from './accounts/ResetPassword';
import Signup from './accounts/Signup';
import ChangePassword from './accounts/ChangePassword';
import ChangeList from './admin/core/masterstudent/ChangeList';
import ImportStudents from './core/ImportStudents';
import MyProfile from './core/MyProfile';
import AdminDashboard from './dashboard/AdminDashboard';
import StudentDashboard from './dashboard/StudentDashboard';
import VisitorDashboard from './dashboard/VisitorDashboard';
import StudentHub from './studyhub/StudentHub';
import MaterialCard from './studyhub/components/MaterialCard';

// Projects Modules
import StudentSubmitProject from './projects/StudentSubmitProject';
import FindMembers from './projects/FindMembers';
import StudentMyProjects from './projects/StudentMyProjects';
import StudentProjectGroups from './projects/StudentProjectGroups';
import AdminProjectDashboard from './projects/AdminProjectDashboard';

// Events Modules
import StudentViewEvents from './events/StudentViewEvents';
import StudentEventDetail from './events/StudentEventDetail';
import AdminCreateEvent from './dashboard/AdminCreateEvent';
import AdminEventGalleries from './dashboard/AdminEventGalleries';

// Notice Modules
import AdminCreateNotice from './dashboard/AdminCreateNotice';
import NoticeList from './dashboard/NoticeList';

// Campus Modules
import AboutCollege from './campus/AboutCollege';
import Departments from './campus/Departments';
import FacultyDirectory from './campus/FacultyDirectory';
import CampusFacilities from './campus/CampusFacilities';
import Clubs from './campus/Clubs';

// Dynamic Config Nodes
import AdminCreateProject from './dashboard/AdminCreateProject';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Authentication Gateways */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-otp" element={<VerifyOtp />} />
          <Route path="/resetpassword" element={<ResetPassword />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/" element={<Navigate to="/dashboard" />} />

          {/* Protected FSD Profile Node */}
          <Route path="/profile" element={<ProtectedRoute><Layout><Profile /></Layout></ProtectedRoute>} />
          <Route path="/change_password" element={<ProtectedRoute><Layout><ChangePassword /></Layout></ProtectedRoute>} />

          {/* Protected Hybrid Redirect Nodes synchronized explicitly to Sidebar URIs */}
          <Route path="/dashboard" element={<ProtectedRoute><Layout><DashboardRouter /></Layout></ProtectedRoute>} />
          <Route path="/attendance" element={<ProtectedRoute><Layout><Attendance /></Layout></ProtectedRoute>} />
          <Route path="/timetable_view" element={<ProtectedRoute><Layout><Timetable /></Layout></ProtectedRoute>} />
          <Route path="/studyhub" element={<ProtectedRoute><Layout><StudyHub /></Layout></ProtectedRoute>} />
          <Route path="/marks" element={<ProtectedRoute><Layout><Marks /></Layout></ProtectedRoute>} />
          <Route path="/internal_marks" element={<ProtectedRoute><Layout><InternalMarksStudent /></Layout></ProtectedRoute>} />
          <Route path="/studyhub_admin_upload" element={<ProtectedRoute><Layout><AdminUpload /></Layout></ProtectedRoute>} />
          <Route path="/studyhub_student_notes" element={<ProtectedRoute><Layout><StudyHub page_title="Class Notes" resource_type="notes" /></Layout></ProtectedRoute>} />
          <Route path="/studyhub_student_xb" element={<ProtectedRoute><Layout><StudyHub page_title="Question Banks" resource_type="question_bank" /></Layout></ProtectedRoute>} />
          <Route path="/studyhub_student_syllabus" element={<ProtectedRoute><Layout><StudyHub page_title="Academic Syllabus" resource_type="syllabus" /></Layout></ProtectedRoute>} />
          <Route path="/studyhub_student_books" element={<ProtectedRoute><Layout><StudyHub page_title="Books & Resources" resource_type="books" /></Layout></ProtectedRoute>} />

          {/* Advanced Projects Architecture Module */}
          <Route path="/projects/submission" element={<ProtectedRoute><Layout><StudentSubmitProject /></Layout></ProtectedRoute>} />
          <Route path="/projects/find_members" element={<ProtectedRoute><Layout><FindMembers /></Layout></ProtectedRoute>} />
          <Route path="/projects/my_groups" element={<ProtectedRoute><Layout><StudentMyProjects /></Layout></ProtectedRoute>} />
          <Route path="/project_groups" element={<ProtectedRoute><Layout><StudentProjectGroups /></Layout></ProtectedRoute>} />
          <Route path="/projects/admin" element={<ProtectedRoute><Layout><AdminProjectDashboard /></Layout></ProtectedRoute>} />
          <Route path="/admin/projects/configure" element={<ProtectedRoute><Layout><AdminCreateProject /></Layout></ProtectedRoute>} />

          {/* Events Native Placeholder */}
          <Route path="/upcoming_events" element={<ProtectedRoute><Layout><StudentViewEvents /></Layout></ProtectedRoute>} />
          <Route path="/events/details/:eventId" element={<ProtectedRoute><Layout><StudentEventDetail /></Layout></ProtectedRoute>} />
          <Route path="/admin/events/create" element={<ProtectedRoute><Layout><AdminCreateEvent /></Layout></ProtectedRoute>} />
          <Route path="/admin/event_galleries/:event_id" element={<ProtectedRoute><Layout><AdminEventGalleries /></Layout></ProtectedRoute>} />

          <Route path="/admin/notices/create" element={<ProtectedRoute><Layout><AdminCreateNotice /></Layout></ProtectedRoute>} />

          {/* Grievance Redressal Phase 68 Node */}
          <Route path="/complaints" element={<ProtectedRoute><Layout><AnonymousComplaints /></Layout></ProtectedRoute>} />

          <Route path="/logout" element={<LogoutRoute />} />

          {/* Core Notice Nodes */}
          <Route path="/notices" element={<ProtectedRoute><Layout><NoticeList category="all" /></Layout></ProtectedRoute>} />
          <Route path="/academic_notices" element={<ProtectedRoute><Layout><NoticeList category="academic" /></Layout></ProtectedRoute>} />
          <Route path="/general_notices" element={<ProtectedRoute><Layout><NoticeList category="general" /></Layout></ProtectedRoute>} />
          <Route path="/circulars" element={<ProtectedRoute><Layout><NoticeList category="circular" /></Layout></ProtectedRoute>} />

          {/* Campus Subsystem Nodes */}
          <Route path="/campus/about" element={<ProtectedRoute><Layout><AboutCollege /></Layout></ProtectedRoute>} />
          <Route path="/about" element={<ProtectedRoute><Layout><AboutCollege /></Layout></ProtectedRoute>} />
          <Route path="/about_college" element={<ProtectedRoute><Layout><AboutCollege /></Layout></ProtectedRoute>} />
          <Route path="/about-college" element={<ProtectedRoute><Layout><AboutCollege /></Layout></ProtectedRoute>} />
          <Route path="/aboutcollege" element={<ProtectedRoute><Layout><AboutCollege /></Layout></ProtectedRoute>} />
          <Route path="/campus/departments" element={<ProtectedRoute><Layout><Departments /></Layout></ProtectedRoute>} />
          <Route path="/departments" element={<ProtectedRoute><Layout><Departments /></Layout></ProtectedRoute>} />
          <Route path="/campus/faculty" element={<ProtectedRoute><Layout><FacultyDirectory /></Layout></ProtectedRoute>} />
          <Route path="/faculty" element={<ProtectedRoute><Layout><FacultyDirectory /></Layout></ProtectedRoute>} />
          <Route path="/campus/facilities" element={<ProtectedRoute><Layout><CampusFacilities /></Layout></ProtectedRoute>} />
          <Route path="/facilities" element={<ProtectedRoute><Layout><CampusFacilities /></Layout></ProtectedRoute>} />
          <Route path="/campus/clubs" element={<ProtectedRoute><Layout><Clubs /></Layout></ProtectedRoute>} />
          <Route path="/clubs" element={<ProtectedRoute><Layout><Clubs /></Layout></ProtectedRoute>} />

          {/* Fallback Legacy generic route nodes */}
          <Route path="/pdfviewer" element={<ProtectedRoute><Layout hideFooter noPadding><PdfViewer /></Layout></ProtectedRoute>} />
          <Route path="/studyhub/pdf_viewer/:materialId" element={<ProtectedRoute><Layout hideFooter noPadding><PdfViewer /></Layout></ProtectedRoute>} />
          <Route path="/aichat" element={<ProtectedRoute><Layout hideFooter noPadding><AiChat /></Layout></ProtectedRoute>} />
          <Route path="/studyhub/ai_chat/:materialId" element={<ProtectedRoute><Layout hideFooter noPadding><AiChat /></Layout></ProtectedRoute>} />
          <Route path="/ai_assistant" element={<ProtectedRoute><Layout hideFooter noPadding><AiChat /></Layout></ProtectedRoute>} />
          <Route path="/ai_study" element={<ProtectedRoute><Layout hideFooter noPadding><AiChat /></Layout></ProtectedRoute>} />
          <Route path="/ai_summarizer" element={<ProtectedRoute><Layout hideFooter noPadding><AiChat /></Layout></ProtectedRoute>} />
          <Route path="/ai_questions" element={<ProtectedRoute><Layout hideFooter noPadding><AiChat /></Layout></ProtectedRoute>} />
          <Route path="/calendar" element={<ProtectedRoute><Layout><Calendar /></Layout></ProtectedRoute>} />
          <Route path="/academic_calendar" element={<ProtectedRoute><Layout><Calendar /></Layout></ProtectedRoute>} />
          <Route path="/timetable-empty" element={<ProtectedRoute><Layout><TimetableEmpty /></Layout></ProtectedRoute>} />
          <Route path="/calendar_management" element={<ProtectedRoute><Layout><Management /></Layout></ProtectedRoute>} />
          <Route path="/home-landing" element={<ProtectedRoute><Layout><HomeLanding /></Layout></ProtectedRoute>} />
          <Route path="/attendance-admin" element={<ProtectedRoute><Layout><AttendanceAdmin /></Layout></ProtectedRoute>} />
          <Route path="/timetablemanagement" element={<ProtectedRoute><Layout><TimetableManagement /></Layout></ProtectedRoute>} />
          <Route path="/internalmarks-student" element={<ProtectedRoute><Layout><InternalMarksStudent /></Layout></ProtectedRoute>} />
          <Route path="/internalmarks-admin" element={<ProtectedRoute><Layout><InternalMarksAdmin /></Layout></ProtectedRoute>} />
          <Route path="/-adminupload" element={<ProtectedRoute><Layout><AdminUpload /></Layout></ProtectedRoute>} />
          <Route path="/importattendance" element={<ProtectedRoute><Layout><ImportAttendance /></Layout></ProtectedRoute>} />
          <Route path="/footer" element={<ProtectedRoute><Layout><Footer /></Layout></ProtectedRoute>} />
          <Route path="/home" element={<ProtectedRoute><Layout><Home /></Layout></ProtectedRoute>} />
          <Route path="/navbar" element={<ProtectedRoute><Layout><Navbar /></Layout></ProtectedRoute>} />
          <Route path="/placeholder" element={<ProtectedRoute><Layout><Placeholder /></Layout></ProtectedRoute>} />
          <Route path="/attendancestudent" element={<ProtectedRoute><Layout><AttendanceStudent /></Layout></ProtectedRoute>} />

          <Route path="/changelist" element={<ProtectedRoute><Layout><ChangeList /></Layout></ProtectedRoute>} />
          <Route path="/importstudents" element={<ProtectedRoute><Layout><ImportStudents /></Layout></ProtectedRoute>} />
          <Route path="/myprofile" element={<ProtectedRoute><Layout><MyProfile /></Layout></ProtectedRoute>} />
          <Route path="/admindashboard" element={<ProtectedRoute><Layout><AdminDashboard /></Layout></ProtectedRoute>} />
          <Route path="/studentdashboard" element={<ProtectedRoute><Layout><StudentDashboard /></Layout></ProtectedRoute>} />
          <Route path="/visitordashboard" element={<ProtectedRoute><Layout><VisitorDashboard /></Layout></ProtectedRoute>} />
          <Route path="/studenthub" element={<ProtectedRoute><Layout><StudentHub /></Layout></ProtectedRoute>} />
          <Route path="/materialcard" element={<ProtectedRoute><Layout><MaterialCard /></Layout></ProtectedRoute>} />

          {/* Advanced In-Place Fallback interception to retain literal URL routing for nested CSS highlighting. */}
          <Route path="*" element={<ProtectedRoute><Layout><Placeholder /></Layout></ProtectedRoute>} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
