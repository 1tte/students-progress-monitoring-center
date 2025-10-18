import React from 'react';
import FaceAttendance from '../../../components/faceAttendance';

const AdminCCTVPage = () => {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">CCTV Admin: Absensi Real-time</h1>
      <p className="text-gray-600 mb-4">
        Halaman ini menggunakan kamera untuk mendeteksi dan mengenali wajah siswa guna mencatat absensi secara otomatis.
      </p>
      <FaceAttendance />
    </div>
  );
};

export default AdminCCTVPage;
