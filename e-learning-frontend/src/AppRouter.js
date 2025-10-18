import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import HomePage from './pages/HomePage';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import MainLayout from './components/MainLayout';

// Halaman Admin
import AdminDashboard from './pages/dashboards/admin/AdminDashboard';
import UserManagementPage from './pages/dashboards/admin/UserManagementPage';
import CourseManagementPage from './pages/dashboards/admin/CourseManagementPage';
import LessonManagementPage from './pages/dashboards/admin/LessonManagementPage';
import AdminCCTVPage from './pages/dashboards/admin/AdminCCTVPage';
import AdminAttendancePage from './pages/dashboards/admin/AdminAttendancePage'; // <-- Tambahkan ini

// Halaman Guru
import GuruDashboard from './pages/dashboards/guru/GuruDashboard';
import GuruCCTVPage from './pages/dashboards/guru/GuruCCTVPage';
import GuruAttendancePage from './pages/dashboards/guru/GuruAttendancePage'; // <-- Tambahkan ini

// Halaman Siswa
import SiswaDashboard from './pages/dashboards/siswa/SiswaDashboard';
import CourseSiswa from './pages/dashboards/siswa/CourseSiswa';
import SiswaAttendancePage from './pages/dashboards/siswa/SiswaAttendancePage'; // <-- Tambahkan ini

// Halaman Orangtua
import OrangtuaDashboard from './pages/dashboards/orangtua/OrangtuaDashboard';
import OrangtuaCCTVPage from './pages/dashboards/orangtua/OrangtuaCCTVPage';
import OrangtuaAttendancePage from './pages/dashboards/orangtua/OrangtuaAttendancePage'; // <-- Tambahkan ini

import ForumPage from './pages/forum/ForumPage';
import CreatePostPage from './pages/forum/CreatePostPage';
import PostDetailPage from './pages/forum/PostDetailPage';
import EditPostPage from './pages/forum/EditPostPage';

import CourseDetailPage from './pages/dashboards/admin/CourseDetailPage';

// Komponen untuk rute yang dilindungi
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  return children;
};

// Component to handle redirection based on user role
const RedirectHandler = () => {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  switch (user.role) {
    case 'admin':
      return <Navigate to="/admin/dashboard" replace />;
    case 'guru':
      return <Navigate to="/guru/dashboard" replace />;
    case 'siswa':
      return <Navigate to="/siswa/dashboard" replace />;
    case 'orangtua':
      return <Navigate to="/orangtua/dashboard" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
};

const AppRouter = () => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading aplikasi...</div>;
  const isLoggedIn = !!user;

  return (
    <Routes>
      {/* Jika sudah login, redirect ke halaman yang sesuai. Jika belum, tampilkan HomePage. */}
      <Route path="/" element={isLoggedIn ? <RedirectHandler /> : <HomePage />} />
      <Route path="/login" element={isLoggedIn ? <RedirectHandler /> : <Login />} />
      <Route path="/register" element={<Register />} />
      
      {/* Grup rute yang dilindungi */}
      <Route element={<PrivateRoute><MainLayout /></PrivateRoute>}>
        
        {/* Rute Admin */}
        <Route path="admin/dashboard" element={<AdminDashboard />} />
        <Route path="admin/users" element={<UserManagementPage />} />
        <Route path="admin/courses" element={<CourseManagementPage />} />
        <Route path="admin/courses/:courseId/lessons" element={<LessonManagementPage />} />
        <Route path="admin/cctv" element={<AdminCCTVPage />} />
        <Route path="admin/attendance" element={<AdminAttendancePage />} />
        
        {/* Rute Guru */}
        <Route path="guru/dashboard" element={<GuruDashboard />} />
        <Route path="guru/courses" element={<CourseManagementPage />} />
        <Route path="guru/courses/:courseId/lessons" element={<LessonManagementPage />} />
        <Route path="guru/cctv" element={<GuruCCTVPage />} />
        <Route path="guru/attendance" element={<GuruAttendancePage />} />

        {/* Rute Siswa */}
        <Route path="siswa/dashboard" element={<SiswaDashboard />} />
        <Route path="siswa/my-courses" element={<CourseSiswa />} />
        <Route path="siswa/attendance" element={<SiswaAttendancePage />} />
        
        {/* Rute Orangtua */}
        <Route path="orangtua/dashboard" element={<OrangtuaDashboard />} />
        <Route path="orangtua/cctv" element={<OrangtuaCCTVPage />} />
        <Route path="orangtua/attendance" element={<OrangtuaAttendancePage />} />

        {/* Rute Baru untuk Forum Diskusi */}
        <Route path="forum" element={<ForumPage />} />
        <Route path="forum/new" element={<CreatePostPage />} />
        <Route path="forum/posts/:postId" element={<PostDetailPage />} />
        <Route path="forum/posts/:postId/edit" element={<EditPostPage />} />
        
        {/* Rute Umum */}
        <Route path="courses/:id" element={<CourseDetailPage />} />
      </Route>
      
      {/* Rute untuk halaman yang tidak ditemukan */}
      <Route path="*" element={<div>Halaman tidak ditemukan.</div>} />
    </Routes>
  );
};

export default AppRouter;
