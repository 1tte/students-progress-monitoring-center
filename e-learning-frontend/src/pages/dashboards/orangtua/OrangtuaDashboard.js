import React, { useState, useEffect } from 'react';
import api from '../../../api/api';
import { useAuth } from '../../../contexts/AuthContext';

const OrangtuaDashboard = () => {
  const { user } = useAuth(); // Ambil data pengguna yang sedang login
  
  const [studentData, setStudentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user && user.role === 'orangtua') {
      fetchStudentData();
    } else {
      setLoading(false);
      setError('Anda tidak memiliki izin untuk melihat halaman ini.');
    }
  }, [user]);

  const fetchStudentData = async () => {
    try {
      const response = await api.get('/users/my-child-courses');
      setStudentData(response.data);
    } catch (err) {
      setError("Gagal mengambil data anak.");
      console.error("Failed to fetch student data:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Memuat data anak...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }
  
  if (!studentData) {
    return <div>Data anak tidak ditemukan.</div>;
  }

  return (
    <div>
      <h3>Dashboard Orang Tua</h3>
      <p>Selamat datang, Orang Tua!</p>

      {/* Bagian Progres Belajar Anak */}
      <h4>Progres Belajar Anak: {studentData.studentName}</h4>
      {studentData.courses.length > 0 ? (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {studentData.courses.map(course => (
            <li key={course._id} style={{ marginBottom: '0.5rem' }}>
              <strong>{course.title}</strong> (Instruktur: {course.instructor?.name || 'N/A'})
            </li>
          ))}
        </ul>
      ) : (
        <p>{studentData.studentName} belum mengikuti kursus apa pun.</p>
      )}

      <hr style={{ margin: '2rem 0' }} />
      <p>Fitur lain seperti melihat nilai atau menghubungi guru akan segera tersedia.</p>
    </div>
  );
};

export default OrangtuaDashboard;