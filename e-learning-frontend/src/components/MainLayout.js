import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  FaTachometerAlt,
  FaUsers,
  FaBook,
  FaUserTie,
  FaUserGraduate,
  FaVideo,
  FaSignOutAlt,
  FaCalendarCheck,
  FaComments,
} from 'react-icons/fa';

const LOGO_URL = 'https://pbs.twimg.com/profile_images/1458089909441515523/3PScEEWK_400x400.jpg';

const MainLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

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
    
    // Link forum yang akan kita gunakan berulang kali
    const forumLink = { to: '/forum', text: 'Forum Diskusi', icon: <FaComments /> };

    switch (user.role) {
      case 'admin':
        return [
          { to: '/admin/dashboard', text: 'Dashboard', icon: <FaTachometerAlt /> },
          { to: '/admin/users', text: 'Manajemen Pengguna', icon: <FaUsers /> },
          { to: '/admin/courses', text: 'Manajemen Kursus', icon: <FaBook /> },
          { to: '/admin/attendance', text: 'Manajemen Absensi', icon: <FaCalendarCheck /> },
          forumLink, // <-- Tambahkan di sini
          { to: '/admin/cctv', text: 'CCTV', icon: <FaVideo /> },
        ];
      case 'guru':
        return [
          { to: '/guru/dashboard', text: 'Dashboard', icon: <FaTachometerAlt /> },
          { to: '/guru/courses', text: 'Kursus Saya', icon: <FaUserTie /> },
          { to: '/guru/attendance', text: 'Manajemen Absensi', icon: <FaCalendarCheck /> },
          forumLink, // <-- Tambahkan di sini
          { to: '/guru/cctv', text: 'CCTV', icon: <FaVideo /> },
        ];
      case 'siswa':
        return [
          { to: '/siswa/dashboard', text: 'Dashboard', icon: <FaTachometerAlt /> },
          { to: '/siswa/my-courses', text: 'Kursus Saya', icon: <FaUserGraduate /> },
          { to: '/siswa/attendance', text: 'Riwayat Absensi', icon: <FaCalendarCheck /> },
          forumLink, // <-- Tambahkan di sini
        ];
      case 'orangtua':
        return [
          { to: '/orangtua/dashboard', text: 'Dashboard', icon: <FaTachometerAlt /> },
          forumLink, // <-- Tambahkan di sini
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

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar - Menggunakan w-20 untuk mobile dan w-72 untuk desktop */}
      <aside className="fixed inset-y-0 left-0 z-50 w-20 sm:w-72 bg-white shadow-lg border-r border-gray-200 flex-shrink-0 transition-all duration-300 ease-in-out">
        <div className="h-full flex flex-col">
          {/* Sidebar Header - Logo dan Judul */}
          <div className="flex items-center justify-center p-4 border-b border-gray-100 sm:justify-start sm:space-x-3">
            <div className={`w-10 h-10 flex-shrink-0 rounded-full overflow-hidden flex items-center justify-center bg-gray-100`}>
              <img src={LOGO_URL} alt="Company Logo" className="w-full h-full object-cover" />
            </div>
            <div className="hidden sm:block">
              <h2 className="text-lg font-semibold text-gray-900 capitalize">
                {user?.role} Portal
              </h2>
            </div>
          </div>
          
          {/* Navigation Links */}
          <nav className="flex-1 p-2 sm:p-4 overflow-y-auto">
            <ul className="space-y-2">
              {sidebarLinks.map((link, index) => (
                <li key={link.to}>
                  <NavLink 
                    to={link.to} 
                    className={({ isActive }) => 
                      `flex items-center px-2 py-3 sm:px-4 font-medium rounded-xl transition-all duration-200 group ${
                        isActive 
                          ? `${roleColors[user?.role] || 'bg-blue-500'} text-white shadow-lg` 
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                      }`
                    }
                  >
                    <span className="w-6 h-6 flex items-center justify-center flex-shrink-0">
                      {link.icon}
                    </span>
                    <span className="ml-4 truncate hidden sm:block">
                      {link.text}
                    </span>
                    {/* Mobile Tooltip */}
                    <div className="sm:hidden absolute left-16 bg-gray-900 text-white px-2 py-1 rounded text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                      {link.text}
                    </div>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          
          {/* User Profile & Logout */}
          <div className="p-2 sm:p-4 border-t border-gray-100 space-y-4">
            {/* User Info - Hidden on Mobile */}
            <div className="hidden sm:flex items-center space-x-3 p-3 bg-gray-50 rounded-xl">
              <div className={`w-10 h-10 ${roleColors[user?.role] || 'bg-gray-500'} rounded-full flex items-center justify-center flex-shrink-0`}>
                <span className="text-white font-semibold text-sm">
                  {user?.name?.charAt(0).toUpperCase()} 
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-gray-900 truncate">
                  {user?.name}
                </div>
                <div className="text-xs text-gray-500 truncate">
                  {user?.email}
                </div>
              </div>
            </div>
            
            {/* Logout Button */}
            <button 
              onClick={handleLogout} 
              className="w-full flex items-center justify-center px-2 py-3 sm:px-4 text-sm font-medium text-red-600 bg-red-50 rounded-xl hover:bg-red-100 transition-colors duration-200 group relative"
            >
              <FaSignOutAlt className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:block">Logout</span>
              {/* Mobile Tooltip */}
              <div className="sm:hidden absolute left-16 bg-gray-900 text-white px-2 py-1 rounded text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                Logout
              </div>
            </button>
          </div>
        </div>
      </aside>
      
      {/* Main Content */}
      <div className="flex-1 ml-20 sm:ml-72 min-w-0 bg-gray-50 transition-all duration-300 ease-in-out">
        <main className="h-screen overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default MainLayout;