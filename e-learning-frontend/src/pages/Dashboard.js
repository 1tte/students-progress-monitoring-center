import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import AdminDashboard from './dashboards/admin/AdminDashboard';
import GuruDashboard from './dashboards/guru/GuruDashboard';
import SiswaDashboard from './dashboards/siswa/SiswaDashboard';
import OrangtuaDashboard from './dashboards/orangtua/OrangtuaDashboard';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const dashboardComponents = {
    'admin': AdminDashboard,
    'guru': GuruDashboard,
    'siswa': SiswaDashboard,
    'orangtua': OrangtuaDashboard,
  };

  const UserDashboard = dashboardComponents[user?.role];
  
  return (
    <div>
      <h1>Dashboard E-Learning</h1>
      {UserDashboard ? <UserDashboard /> : <div>Selamat datang di Dashboard!</div>}
      <button onClick={handleLogout} style={{ marginTop: '20px' }}>Logout</button>
    </div>
  );
};

export default Dashboard;