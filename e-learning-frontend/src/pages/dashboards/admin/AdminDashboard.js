import React, { useState, useEffect } from 'react';
import api from '../../../api/api';

// --- Komponen Ikon Sederhana (dibuat di sini agar tidak perlu instal library) ---

// Ikon untuk "Total Pengguna"
const UsersIcon = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
  </svg>
);

// Ikon untuk "Total Kursus"
const BookOpenIcon = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
  </svg>
);

// Ikon untuk Peringatan/Error
const ExclamationIcon = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
  </svg>
);


// --- Komponen Kartu Statistik ---

const StatCard = ({ title, value, icon: Icon }) => (
  <div className="bg-white rounded-xl shadow-md p-6 flex items-center justify-between">
    <div>
      <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider">{title}</h4>
      <h3 className="text-4xl font-extrabold text-gray-900 mt-1">{value}</h3>
    </div>
    <div className="bg-blue-100 text-blue-600 p-3 rounded-full">
      <Icon className="h-8 w-8" />
    </div>
  </div>
);

// --- Komponen Kerangka (Skeleton) untuk Kartu ---

const StatCardSkeleton = () => (
  <div className="bg-white rounded-xl shadow-md p-6 flex items-center justify-between animate-pulse">
    <div>
      <div className="h-4 bg-gray-200 rounded-md w-24 mb-2"></div>
      <div className="h-10 bg-gray-200 rounded-md w-16"></div>
    </div>
    <div className="bg-gray-200 p-3 rounded-full h-14 w-14"></div>
  </div>
);


// --- Komponen Dashboard Utama ---

const AdminDashboard = () => {
  const [stats, setStats] = useState({ totalUsers: 0, totalCourses: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Set loading true di awal (meskipun sudah true)
        // Ini berguna jika Anda menambahkan tombol "refresh" nanti
        setLoading(true); 
        setError(null);
        
        // Simulasikan waktu loading agar kerangka terlihat (hapus di produksi)
        // await new Promise(resolve => setTimeout(resolve, 1500)); 
        
        const response = await api.get('/users/stats');
        setStats(response.data);
      } catch (err) {
        setError("Gagal mengambil statistik. Silakan coba lagi nanti.");
        console.error("Failed to fetch stats:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  // --- Wrapper Konten (untuk menghindari duplikasi) ---
  const DashboardContent = ({ children }) => (
    <div className="p-8 font-sans bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        {/* Render judul dan subjudul, bahkan saat loading (atau versi kerangka-nya) */}
        {loading ? (
          <>
            <div className="h-9 w-1/2 bg-gray-300 rounded-md animate-pulse mb-6"></div>
            <div className="h-5 w-3/4 bg-gray-200 rounded-md animate-pulse mb-8"></div>
          </>
        ) : (
          <>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Dashboard Admin</h2>
            <p className="text-gray-600 mb-8">Ringkasan sistem dan statistik penting.</p>
          </>
        )}
        {children}
      </div>
    </div>
  );

  // --- Tampilan Loading (Skeleton) ---
  if (loading) {
    return (
      <DashboardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <StatCardSkeleton />
          <StatCardSkeleton />
        </div>
      </DashboardContent>
    );
  }

  // --- Tampilan Error ---
  if (error) {
    return (
      <DashboardContent>
        <div className="p-4 text-red-800 bg-red-100 rounded-lg border border-red-300 flex items-center" role="alert">
          <ExclamationIcon className="h-6 w-6 text-red-600" />
          <span className="ml-3 font-medium">{error}</span>
        </div>
      </DashboardContent>
    );
  }

  // --- Tampilan Sukses ---
  return (
    <DashboardContent>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <StatCard 
          title="Total Pengguna" 
          value={stats.totalUsers} 
          icon={UsersIcon} 
        />
        <StatCard 
          title="Total Kursus" 
          value={stats.totalCourses} 
          icon={BookOpenIcon}
        />
        {/* Anda bisa tambahkan kartu lain di sini dengan mudah */}
        {/* <StatCard title="Pendapatan" value={"Rp 12.3Jt"} icon={CashIcon} /> */}
      </div>
    </DashboardContent>
  );
};

export default AdminDashboard;