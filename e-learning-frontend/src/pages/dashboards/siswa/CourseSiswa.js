import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import api from '../../../api/api';
import { useNavigate } from 'react-router-dom';

const SiswaDashboard = () => {
  const { user } = useAuth();
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [discoverCourses, setDiscoverCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const enrolledRes = await api.get('/courses/my-enrolled-courses');
      const discoverRes = await api.get('/courses/discover');
      
      setEnrolledCourses(enrolledRes.data);
      setDiscoverCourses(discoverRes.data);
    } catch (err) {
      setError("Gagal mengambil daftar kursus.");
      console.error("Failed to fetch courses:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async (courseId) => {
    try {
      await api.post(`/courses/${courseId}/enroll`);
      alert('Berhasil bergabung dengan kursus!');
      fetchCourses();
    } catch (err) {
      alert('Gagal bergabung dengan kursus.');
      console.error('Failed to enroll:', err);
    }
  };
  
  const handleViewCourse = (courseId) => {
    navigate(`/courses/${courseId}`);
  };

  if (loading) {
    return <div>Memuat data dashboard...</div>;
  }

  if (error) {
    return <div className="p-4 text-red-700 bg-red-100 rounded-lg">{error}</div>;
  }

  return (
    <div className="p-8 font-sans bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <h3 className="text-3xl font-bold text-gray-900 mb-6">Dashboard Siswa</h3>
        <p className="text-gray-600 mb-8">Selamat datang, Siswa!</p>

        {/* Bagian Kursus yang Diikuti */}
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200 mb-8">
          <h4 className="text-xl font-semibold text-gray-800 mb-4">Kursus yang Anda Ikuti</h4>
          {enrolledCourses.length > 0 ? (
            <ul className="space-y-4">
              {enrolledCourses.map(course => (
                <li key={course._id} className="p-4 bg-gray-50 rounded-lg flex flex-col sm:flex-row justify-between sm:items-center border border-gray-200">
                  <span 
                    onClick={() => handleViewCourse(course._id)} 
                    className="cursor-pointer font-bold text-blue-600 hover:underline mb-2 sm:mb-0"
                  >
                    {course.title}
                  </span>
                  <div className="text-gray-500 text-sm">
                    (Instruktur: {course.instructor?.name || 'N/A'})
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500">Anda belum mengikuti kursus apa pun.</p>
          )}
        </div>

        <hr className="my-8 border-gray-200" />

        {/* Bagian Jelajahi Kursus */}
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <h4 className="text-xl font-semibold text-gray-800 mb-4">Jelajahi Kursus Baru</h4>
          {discoverCourses.length > 0 ? (
            <ul className="space-y-4">
              {discoverCourses.map(course => (
                <li key={course._id} className="p-4 bg-gray-50 rounded-lg flex flex-col sm:flex-row justify-between sm:items-center border border-gray-200">
                  <span 
                    onClick={() => handleViewCourse(course._id)} 
                    className="cursor-pointer font-bold text-blue-600 hover:underline mb-2 sm:mb-0"
                  >
                    {course.title}
                  </span>
                  <div className="text-gray-500 text-sm">
                    (Instruktur: {course.instructor?.name || 'N/A'})
                    <button 
                      onClick={() => handleEnroll(course._id)} 
                      className="ml-4 px-3 py-1 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors duration-200 text-xs"
                    >
                      Gabung
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500">Tidak ada kursus baru yang tersedia saat ini.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default SiswaDashboard;