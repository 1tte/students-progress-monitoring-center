import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../../api/api';

const GuruDashboard = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMyCourses();
  }, []);

  const fetchMyCourses = async () => {
    try {
      setLoading(true);
      const response = await api.get('/courses/my');
      setCourses(response.data);
    } catch (err) {
      setError('Gagal mengambil daftar kursus Anda.');
      console.error('Failed to fetch courses:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Memuat daftar kursus Anda...</div>;
  }

  if (error) {
    return <div className="p-4 text-red-700 bg-red-100 rounded-lg">{error}</div>;
  }

  return (
    <div className="p-8 font-sans bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <h3 className="text-3xl font-bold text-gray-900 mb-2">Dashboard Guru</h3>
        <p className="text-gray-600 mb-6">Selamat datang, Guru!</p>
        
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-xl font-semibold text-gray-800">Kursus Saya</h4>
            <button 
              onClick={() => navigate(`/guru/courses`)} 
              className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg shadow-md hover:bg-blue-700 transition-colors duration-200"
            >
              Buat Kursus Baru
            </button>
          </div>
          
          {courses.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Judul Kursus</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal Dibuat</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {courses.map(course => (
                    <tr key={course._id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{course.title}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(course.createdAt).toLocaleDateString()}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <button onClick={() => navigate(`/guru/courses`)} className="text-blue-600 hover:text-blue-900 mr-4">Kelola Kursus</button>
                        <button onClick={() => navigate(`/guru/courses/${course._id}/lessons`)} className="text-indigo-600 hover:text-indigo-900">Kelola Materi</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 mt-4">Anda belum membuat kursus apa pun.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default GuruDashboard;