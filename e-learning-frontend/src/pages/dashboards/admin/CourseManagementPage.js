import React, { useState, useEffect } from 'react';
import api from '../../../api/api';
import { useAuth } from '../../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const CourseManagementPage = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [gurus, setGurus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({ 
    title: '', 
    description: '',
    instructor: ''
  });
  const [editingCourse, setEditingCourse] = useState(null);
  const [dataUpdated, setDataUpdated] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCourses();
    if (user && user.role === 'admin') {
      fetchGurus();
    }
  }, [user, dataUpdated]);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const url = user.role === 'guru' ? '/courses/my' : '/courses';
      const response = await api.get(url);
      setCourses(response.data);
    } catch (err) {
      setError("Gagal mengambil daftar kursus.");
      console.error("Failed to fetch courses:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchGurus = async () => {
    try {
      const response = await api.get('/users/gurus');
      setGurus(response.data);
    } catch (err) {
      console.error("Gagal mengambil daftar guru:", err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCreateOrUpdate = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        instructor: user.role === 'admin' ? formData.instructor : undefined 
      };

      if (editingCourse) {
        await api.put(`/courses/${editingCourse._id}`, payload);
        setEditingCourse(null);
      } else {
        await api.post('/courses', payload);
      }
      setFormData({ title: '', description: '', instructor: '' });
      setDataUpdated(prev => !prev); 
    } catch (err) {
      alert("Gagal menyimpan kursus.");
      console.error("Failed to save course:", err);
    }
  };

  const handleEdit = (course) => {
    setEditingCourse(course);
    setFormData({ 
      title: course.title, 
      description: course.description,
      instructor: user.role === 'admin' ? (course.instructor?._id || '') : ''
    });
  };

  const handleDelete = async (courseId) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus kursus ini?")) {
      try {
        await api.delete(`/courses/${courseId}`);
        setDataUpdated(prev => !prev);
      } catch (err) {
        alert("Gagal menghapus kursus.");
        console.error("Failed to delete course:", err);
      }
    }
  };
  
  const handleViewDetail = (courseId) => {
    navigate(`/courses/${courseId}`);
  };

  const handleManageLessons = (courseId) => {
      const basePath = user.role === 'admin' ? '/admin/courses' : '/guru/courses';
      navigate(`${basePath}/${courseId}/lessons`);
  };

  if (loading) {
    return <div>Memuat data kursus...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }
  
  return (
    <div className="p-8 font-sans bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <h3 className="text-3xl font-bold text-gray-900 mb-6">Manajemen Kursus</h3>
        <p className="text-gray-600 mb-6">Kelola semua kursus di sini.</p>

        {/* Form untuk CREATE/UPDATE */}
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200 mb-6">
          <h4 className="text-xl font-semibold text-gray-800 mb-4">{editingCourse ? 'Edit Kursus' : 'Tambah Kursus Baru'}</h4>
          <form onSubmit={handleCreateOrUpdate} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <input 
              type="text" 
              name="title" 
              value={formData.title} 
              onChange={handleChange} 
              placeholder="Judul Kursus" 
              required 
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            <textarea 
              name="description" 
              value={formData.description} 
              onChange={handleChange} 
              placeholder="Deskripsi" 
              required 
              rows="2"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 md:col-span-2 lg:col-span-1"
            />
            {user && user.role === 'admin' && (
              <select 
                name="instructor" 
                value={formData.instructor} 
                onChange={handleChange} 
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Pilih Instruktur</option>
                {gurus.map(guru => (
                  <option key={guru._id} value={guru._id}>{guru.name} ({guru.email})</option>
                ))}
              </select>
            )}
            <div className="col-span-full flex gap-4 mt-2">
              <button 
                type="submit" 
                className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg shadow-md hover:bg-blue-700 transition-colors duration-200"
              >
                {editingCourse ? 'Simpan Perubahan' : 'Tambah Kursus'}
              </button>
              {editingCourse && (
                <button 
                  type="button" 
                  onClick={() => setEditingCourse(null)} 
                  className="px-6 py-3 bg-gray-100 text-gray-800 font-medium rounded-lg border border-gray-300 shadow-sm hover:bg-gray-200 transition-colors duration-200"
                >
                  Batal
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Daftar Kursus */}
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <h4 className="text-xl font-semibold text-gray-800 mb-4">Daftar Kursus</h4>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Judul</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Instruktur</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal Dibuat</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {courses.map(course => (
                  <tr key={course._id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{course.title}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{course.instructor?.name || 'N/A'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(course.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button onClick={() => handleViewDetail(course._id)} className="text-blue-600 hover:text-blue-900 mr-4">Lihat</button>
                      {(user.role === 'admin' || course.instructor?._id === user._id) && (
                        <>
                          <button onClick={() => handleEdit(course)} className="text-indigo-600 hover:text-indigo-900 mr-4">Edit</button>
                          <button onClick={() => handleDelete(course._id)} className="text-red-600 hover:text-red-900">Hapus</button>
                        </>
                      )}
                      {(user.role === 'admin' || course.instructor?._id === user._id) && (
                        <button onClick={() => handleManageLessons(course._id)} className="text-green-600 hover:text-green-900 ml-4">Materi</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseManagementPage;