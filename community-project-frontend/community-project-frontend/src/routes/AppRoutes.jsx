import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getDashboardPathByRole } from '../utils/helpers';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ProtectedRoute from './ProtectedRoute';
import RoleRoute from './RoleRoute';
import PublicOnlyRoute from './PublicOnlyRoute';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import StudentDashboard from '../pages/student/StudentDashboard';
import StudentProfile from '../pages/student/StudentProfile';
import BrowseNotes from '../pages/student/BrowseNotes';
import NoteDetails from '../pages/student/NoteDetails';
import UploadNote from '../pages/student/UploadNote';
import MyUploadedNotes from '../pages/student/MyUploadedNotes';
import MyBookmarks from '../pages/student/MyBookmarks';
import DownloadHistory from '../pages/student/DownloadHistory';
import NotificationsPage from '../pages/common/NotificationsPage';
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminProfile from '../pages/admin/AdminProfile';
import UserManagement from '../pages/admin/UserManagement';
import DepartmentManagement from '../pages/admin/DepartmentManagement';
import SemesterManagement from '../pages/admin/SemesterManagement';
import SubjectManagement from '../pages/admin/SubjectManagement';
import CategoryManagement from '../pages/admin/CategoryManagement';
import AdminNotesManagement from '../pages/admin/AdminNotesManagement';
import NotFoundPage from '../pages/NotFoundPage';

function RootRedirect() {
  const { isAuthenticated, role, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading DBATU VAULT ..." />;
  }

  return (
    <Navigate
      to={isAuthenticated ? getDashboardPathByRole(role) : '/login'}
      replace
    />
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />

      {/* Public Auth Routes */}
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        {/* Student Routes */}
        <Route
          element={<RoleRoute allowedRoles={['student', 'faculty', 'reporter']} />}
        >
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route path="/student/notes" element={<BrowseNotes />} />
          <Route path="/student/notes/:id" element={<NoteDetails />} />
          <Route path="/student/upload" element={<UploadNote />} />
          <Route path="/student/my-notes" element={<MyUploadedNotes />} />
          <Route path="/student/bookmarks" element={<MyBookmarks />} />
          <Route path="/student/downloads" element={<DownloadHistory />} />
          <Route path="/student/notifications" element={<NotificationsPage />} />
          <Route path="/student/profile" element={<StudentProfile />} />
        </Route>

        {/* Admin Routes */}
        <Route element={<RoleRoute allowedRoles={['admin']} />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<UserManagement />} />
          <Route path="/admin/departments" element={<DepartmentManagement />} />
          <Route path="/admin/semesters" element={<SemesterManagement />} />
          <Route path="/admin/subjects" element={<SubjectManagement />} />
          <Route path="/admin/categories" element={<CategoryManagement />} />
          <Route path="/admin/notes" element={<AdminNotesManagement />} />
          <Route path="/admin/notifications" element={<NotificationsPage />} />
          <Route path="/admin/profile" element={<AdminProfile />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
