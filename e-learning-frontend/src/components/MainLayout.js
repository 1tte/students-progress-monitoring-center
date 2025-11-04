import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  FaTachometerAlt, FaUsers, FaBook, FaUserTie, FaUserGraduate,
  FaVideo, FaSignOutAlt, FaCalendarCheck, FaComments, FaBars, FaTimes
} from 'react-icons/fa';

const LOGO_URL = 'https://pbs.twimg.com/profile_images/1458089909441515523/3PScEEWK_400x400.jpg';

const MainLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  // State untuk mengontrol visibilitas menu di mobile
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Gagal saat logout:', error);
      alert('Gagal logout. Silakan coba lagi.');
    }
  };

  const getSidebarLinks = () => {
    if (!user) return [];
    
    const forumLink = { to: '/forum', text: 'Forum Diskusi', icon: <FaComments /> };

    switch (user.role) {
      case 'admin':
        return [
          { to: '/admin/dashboard', text: 'Dashboard', icon: <FaTachometerAlt /> },
          { to: '/admin/users', text: 'Manajemen Pengguna', icon: <FaUsers /> },
          { to: '/admin/courses', text: 'Manajemen Kursus', icon: <FaBook /> },
          { to: '/admin/attendance', text: 'Manajemen Absensi', icon: <FaCalendarCheck /> },
          forumLink,
          { to: '/admin/cctv', text: 'CCTV', icon: <FaVideo /> },
        ];
      case 'guru':
        return [
          { to: '/guru/dashboard', text: 'Dashboard', icon: <FaTachometerAlt /> },
          { to: '/guru/courses', text: 'Kursus Saya', icon: <FaUserTie /> },
          { to: '/guru/attendance', text: 'Manajemen Absensi', icon: <FaCalendarCheck /> },
          forumLink,
          { to: '/guru/cctv', text: 'CCTV', icon: <FaVideo /> },
        ];
      case 'siswa':
        return [
          { to: '/siswa/dashboard', text: 'Dashboard', icon: <FaTachometerAlt /> },
          { to: '/siswa/my-courses', text: 'Kursus Saya', icon: <FaUserGraduate /> },
          { to: '/siswa/attendance', text: 'Riwayat Absensi', icon: <FaCalendarCheck /> },
          forumLink,
        ];
      case 'orangtua':
        return [
          { to: '/orangtua/dashboard', text: 'Dashboard', icon: <FaTachometerAlt /> },
          forumLink,
          { to: '/orangtua/cctv', text: 'CCTV', icon: <FaVideo /> },
          { to: '/orangtua/attendance', text: 'Absensi Siswa', icon: <FaCalendarCheck /> },
        ];
      default:
        return [];
    }
  };

  const sidebarLinks = getSidebarLinks();
  const roleColors = {
    admin: 'bg-red-500',
    guru: 'bg-blue-500',
    siswa: 'bg-green-500',
    orangtua: 'bg-purple-500'
  };

  // Komponen Sidebar yang bisa digunakan ulang
  const SidebarContent = () => (
    <div className="h-full flex flex-col bg-white">
      {/* Header Sidebar */}
      <div className="flex items-center justify-start p-4 border-b border-gray-100 space-x-3">
        <div className="w-10 h-10 flex-shrink-0 rounded-full overflow-hidden bg-gray-100">
          <img src={LOGO_URL} alt="Company Logo" className="w-full h-full object-cover" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-900 capitalize">
            {user?.role} Portal
          </h2>
        </div>
      </div>
      
      {/* Link Navigasi */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="space-y-2">
          {sidebarLinks.map((link) => (
            <li key={link.to}>
              <NavLink 
                to={link.to} 
                onClick={() => setIsMobileMenuOpen(false)} // Tutup menu saat link di-klik
                className={({ isActive }) => 
                  `flex items-center px-4 py-3 font-medium rounded-xl transition-all duration-200 group ${
                    isActive 
                      ? `${roleColors[user?.role] || 'bg-blue-500'} text-white shadow-lg` 
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`
                }
              >
                <span className="w-6 h-6 flex items-center justify-center flex-shrink-0">
                  {link.icon}
                </span>
                <span className="ml-4 truncate">{link.text}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      
      {/* Profil & Logout */}
      <div className="p-4 border-t border-gray-100 space-y-4">
        <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl">
          <div className={`w-10 h-10 ${roleColors[user?.role] || 'bg-gray-500'} rounded-full flex items-center justify-center flex-shrink-0`}>
            <span className="text-white font-semibold text-sm">
              {user?.name?.charAt(0).toUpperCase()} 
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-gray-900 truncate">{user?.name}</div>
            <div className="text-xs text-gray-500 truncate">{user?.email}</div>
          </div>
        </div>
        
        <button 
          onClick={handleLogout} 
          className="w-full flex items-center justify-center px-4 py-3 text-sm font-medium text-red-600 bg-red-50 rounded-xl hover:bg-red-100 transition-colors duration-200"
        >
          <FaSignOutAlt className="w-4 h-4 mr-2" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Sidebar untuk Desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 w-72 transform -translate-x-full md:translate-x-0 bg-white shadow-lg border-r border-gray-200 transition-transform duration-300 ease-in-out">
        <SidebarContent />
      </aside>

      {/* Sidebar untuk Mobile (Drawer) */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-white shadow-lg transform transition-transform duration-300 ease-in-out md:hidden ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <SidebarContent />
      </aside>

      {/* Overlay saat menu mobile terbuka */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        ></div>
      )}
      
      {/* Konten Utama */}
      <div className="md:ml-72 flex flex-col min-h-screen">
        {/* Header untuk Mobile */}
        <header className="md:hidden sticky top-0 z-20 flex items-center justify-between w-full h-16 px-4 bg-white border-b border-gray-200 shadow-sm">
            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-gray-600 hover:text-gray-900">
                {isMobileMenuOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
            </button>
            <div className="flex items-center">
                <img src={LOGO_URL} alt="Logo" className="w-8 h-8 rounded-full object-cover" />
            </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default MainLayout;