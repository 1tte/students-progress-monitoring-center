import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import HomePage from './pages/HomePage';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import MainLayout from './components/MainLayout';

import AdminDashboard from './pages/dashboards/admin/AdminDashboard';
import UserManagementPage from './pages/dashboards/admin/UserManagementPage';
import CourseManagementPage from './pages/dashboards/admin/CourseManagementPage';
import LessonManagementPage from './pages/dashboards/admin/LessonManagementPage';

import GuruDashboard from './pages/dashboards/guru/GuruDashboard';

import SiswaDashboard from './pages/dashboards/siswa/SiswaDashboard';
import CourseSiswa from './pages/dashboards/siswa/CourseSiswa';

import OrangtuaDashboard from './pages/dashboards/orangtua/OrangtuaDashboard';
import CourseDetailPage from './pages/dashboards/admin/CourseDetailPage';
import RedirectHandler from './pages/RedirectHandler';

// Komponen untuk rute yang dilindungi
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  return children;
};

const AppRouter = () => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading aplikasi...</div>;
  const isLoggedIn = !!user;

  return (
    <Routes>
      <Route path="/" element={isLoggedIn ? <RedirectHandler /> : <HomePage />} />
      <Route path="/login" element={isLoggedIn ? <RedirectHandler /> : <Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/redirect-handler" element={isLoggedIn ? <RedirectHandler /> : <Login />} />

      <Route path="/" element={<PrivateRoute><MainLayout /></PrivateRoute>}>
        {/* Rute dinamis untuk Dashboard */}
        <Route path="dashboard" element={
          user?.role === 'admin' ? <AdminDashboard /> :
          user?.role === 'guru' ? <GuruDashboard /> :
          user?.role === 'siswa' ? <SiswaDashboard /> :
          user?.role === 'orangtua' ? <OrangtuaDashboard /> :
          <Navigate to="/login" />
        } />
        
        {/* Rute Admin */}
        <Route path="admin/dashboard" element={<AdminDashboard />} />
        <Route path="admin/users" element={<UserManagementPage />} />
        <Route path="admin/courses" element={<CourseManagementPage />} />
        <Route path="admin/courses/:courseId/lessons" element={<LessonManagementPage />} />
        
        {/* Rute Guru */}
        <Route path="guru/dashboard" element={<GuruDashboard />} />
        <Route path="guru/courses" element={<CourseManagementPage />} />
        <Route path="guru/courses/:courseId/lessons" element={<LessonManagementPage />} />

        {/* Rute Siswa */}
        <Route path="siswa/dashboard" element={<SiswaDashboard />} />
        <Route path="siswa/my-courses" element={<CourseSiswa />} />
        
        {/* Rute Orangtua */}
        <Route path="orangtua/dashboard" element={<OrangtuaDashboard />} />

        {/* Rute Umum */}
        <Route path="courses/:id" element={<CourseDetailPage />} />
      </Route>
      
      <Route path="*" element={<div>Halaman tidak ditemukan.</div>} />
    </Routes>
  );
};

export default AppRouter;