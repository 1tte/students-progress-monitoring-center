import React, { useState, useEffect } from 'react';
import api from '../../../api/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ totalUsers: 0, totalCourses: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await api.get('/users/stats');
      setStats(response.data);
    } catch (err) {
      setError("Gagal mengambil statistik.");
      console.error("Failed to fetch stats:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Memuat data statistik...</div>;
  }

  if (error) {
    return <div className="p-4 text-red-700 bg-red-100 rounded-lg">{error}</div>;
  }

  return (
    <div className="p-8 font-sans bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-gray-900 mb-6">Dashboard Admin</h2>
        <p className="text-gray-600 mb-8">Ringkasan sistem dan statistik penting.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Kartu Statistik Total Pengguna */}
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <h4 className="text-xl font-semibold text-gray-800 mb-2">Total Pengguna</h4>
            <h3 className="text-4xl font-extrabold text-blue-600">{stats.totalUsers}</h3>
          </div>
          
          {/* Kartu Statistik Total Kursus Aktif */}
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <h4 className="text-xl font-semibold text-gray-800 mb-2">Total Kursus</h4>
            <h3 className="text-4xl font-extrabold text-blue-600">{stats.totalCourses}</h3>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;