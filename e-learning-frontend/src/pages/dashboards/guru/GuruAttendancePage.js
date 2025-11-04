import React from 'react';
import { FaTools } from 'react-icons/fa'; // Mengimpor ikon untuk maintenance

/**
 * Halaman ini dinonaktifkan sementara untuk pemeliharaan.
 * Semua logika pendaftaran wajah, CCTV, dan manajemen telah dihapus
 * dan diganti dengan pesan maintenance.
 */
const AdminAttendancePage = () => {
  return (
    <div className="p-6">
      {/* Container utama untuk pesan maintenance */}
      <div className="flex flex-col items-center justify-center bg-gray-50 p-10 rounded-xl shadow-md border border-gray-200 min-h-[400px] text-center">
        
        {/* Ikon Maintenance */}
        <FaTools className="text-6xl text-yellow-500 mb-6 animate-pulse" />
        
        {/* Judul Halaman */}
        <h1 className="text-3xl font-bold text-gray-800 mb-3">
          Fitur Sedang Dalam Perbaikan
        </h1>
        
        {/* Pesan Deskripsi */}
        <p className="text-lg text-gray-600 max-w-md">
          Maaf, halaman manajemen absensi wajah sedang dalam pemeliharaan. 
          Kami sedang bekerja untuk membuatnya lebih baik dan akan segera kembali.
        </p>
      </div>
    </div>
  );
};

export default AdminAttendancePage;