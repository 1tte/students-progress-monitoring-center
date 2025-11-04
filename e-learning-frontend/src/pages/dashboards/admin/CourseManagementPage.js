import React, { useState, useEffect, useMemo } from 'react';
import api from '../../../api/api';
import { useAuth } from '../../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

// Komponen Ikon
const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" /></svg>;
const DeleteIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;
const LessonIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v11.494m-9-5.747h18" /></svg>;

const CourseManagementPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // State Management
  const [allCourses, setAllCourses] = useState([]);
  const [gurus, setGurus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitError, setSubmitError] = useState('');
  const [formData, setFormData] = useState({ title: '', description: '', instructor: '' });
  const [editingCourse, setEditingCourse] = useState(null);

  // State untuk UI Interaktif
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch data awal
  useEffect(() => {
    fetchInitialData();
  }, [user]);

  const fetchInitialData = () => {
    fetchCourses();
    if (user?.role === 'admin') {
      fetchGurus();
    }
  };

  // Logika filter dengan useMemo untuk efisiensi
  const filteredCourses = useMemo(() => {
    if (!searchTerm) {
      return allCourses;
    }
    return allCourses.filter(course =>
      course.title.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, allCourses]);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      const url = user.role === 'guru' ? '/courses/my' : '/courses';
      const response = await api.get(url);
      setAllCourses(response.data);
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
  
  const resetForm = () => {
    setFormData({ title: '', description: '', instructor: '' });
    setEditingCourse(null);
    setSubmitError('');
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCreateOrUpdate = async (e) => {
    e.preventDefault();
    setSubmitError('');
    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        ...(user.role === 'admin' && { instructor: formData.instructor })
      };

      if (editingCourse) {
        await api.put(`/courses/${editingCourse._id}`, payload);
      } else {
        await api.post('/courses', payload);
      }
      resetForm();
      await fetchCourses();
    } catch (err) {
      setSubmitError("Gagal menyimpan kursus. Pastikan semua data terisi.");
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteClick = (course) => {
    setCourseToDelete(course);
    setShowDeleteModal(true);
  };
  
  const confirmDelete = async () => {
    if (!courseToDelete) return;
    try {
      await api.delete(`/courses/${courseToDelete._id}`);
      await fetchCourses();
    } catch (err) {
      alert("Gagal menghapus kursus.");
      console.error("Failed to delete course:", err);
    } finally {
      setShowDeleteModal(false);
      setCourseToDelete(null);
    }
  };

  const handleManageLessons = (courseId) => {
    const basePath = user.role === 'admin' ? '/admin/courses' : '/guru/courses';
    navigate(`${basePath}/${courseId}/lessons`);
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen text-gray-600">Memuat data kursus...</div>;
  }
  if (error) {
    return <div className="p-4 text-center text-red-700 bg-red-100 rounded-lg">{error}</div>;
  }
  
  return (
    <div className="p-4 md:p-8 font-sans bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">Manajemen Kursus</h3>

        {/* --- FORMULIR CREATE/UPDATE --- */}
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 mb-8">
          <h4 className="text-xl font-semibold text-gray-800 mb-4">{editingCourse ? `Edit: ${editingCourse.title}` : 'Tambah Kursus Baru'}</h4>
          <form onSubmit={handleCreateOrUpdate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="title" className="block mb-1 text-sm font-medium text-gray-700">Judul Kursus</label>
              <input id="title" type="text" name="title" value={formData.title} onChange={handleChange} placeholder="Contoh: Belajar React dari Dasar" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"/>
            </div>
            <div className="md:col-span-2">
              <label htmlFor="description" className="block mb-1 text-sm font-medium text-gray-700">Deskripsi</label>
              <textarea id="description" name="description" value={formData.description} onChange={handleChange} placeholder="Deskripsi singkat mengenai kursus ini" required rows="3" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"/>
            </div>
            {user?.role === 'admin' && (
              <div className="md:col-span-2">
                <label htmlFor="instructor" className="block mb-1 text-sm font-medium text-gray-700">Instruktur</label>
                <select id="instructor" name="instructor" value={formData.instructor} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white">
                  <option value="">Pilih Instruktur</option>
                  {gurus.map(guru => (
                    <option key={guru._id} value={guru._id}>{guru.name} ({guru.email})</option>
                  ))}
                </select>
              </div>
            )}
            <div className="col-span-full flex items-center gap-4 mt-2">
              <button type="submit" className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg shadow-md hover:bg-blue-700 transition-colors">
                {editingCourse ? 'Simpan Perubahan' : 'Tambah Kursus'}
              </button>
              {editingCourse && (
                <button type="button" onClick={resetForm} className="px-6 py-2 bg-gray-200 text-gray-800 font-medium rounded-lg border border-gray-300 hover:bg-gray-300 transition-colors">Batal</button>
              )}
            </div>
            {submitError && <p className="col-span-full text-sm text-red-600 mt-2">{submitError}</p>}
          </form>
        </div>

        {/* --- DAFTAR KURSUS --- */}
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
            <h4 className="text-xl font-semibold text-gray-800">Daftar Kursus ({filteredCourses.length})</h4>
            <input type="text" placeholder="Cari judul kursus..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full md:w-1/3 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"/>
          </div>

          {/* Tampilan Tabel untuk Desktop */}
          <div className="hidden md:block overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Judul</th>
                  {user?.role === 'admin' && <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Instruktur</th>}
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dibuat</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Aksi</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredCourses.map(course => (
                  <tr key={course._id}>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{course.title}</td>
                    {user?.role === 'admin' && <td className="px-6 py-4 text-sm text-gray-500">{course.instructor?.name || 'N/A'}</td>}
                    <td className="px-6 py-4 text-sm text-gray-500">{new Date(course.createdAt).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</td>
                    <td className="px-6 py-4 text-center text-sm font-medium">
                      <div className="flex justify-center items-center gap-2">
                        <button onClick={() => handleManageLessons(course._id)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-green-700 bg-green-100 rounded-md hover:bg-green-200 transition-colors" title="Kelola Materi">
                          <LessonIcon /> Materi
                        </button>
                        <button onClick={() => handleEdit(course)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-700 bg-indigo-100 rounded-md hover:bg-indigo-200 transition-colors" title="Edit Kursus">
                          <EditIcon /> Edit
                        </button>
                        <button onClick={() => handleDeleteClick(course)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-700 bg-red-100 rounded-md hover:bg-red-200 transition-colors" title="Hapus Kursus">
                          <DeleteIcon /> Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Tampilan Kartu untuk Mobile */}
          <div className="md:hidden space-y-4">
            {filteredCourses.map(course => (
              <div key={course._id} className="bg-white p-4 rounded-lg shadow border border-gray-200">
                <div className="mb-2">
                  <p className="font-bold text-lg text-gray-900">{course.title}</p>
                  <p className="text-sm text-gray-500">
                    Oleh: {course.instructor?.name || 'N/A'}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    Dibuat: {new Date(course.createdAt).toLocaleDateString('id-ID')}
                  </p>
                </div>
                {/* --- PERUBAHAN DI SINI --- */}
                <div className="mt-4 pt-4 border-t border-gray-200 flex justify-center gap-2">
                  <button onClick={() => handleManageLessons(course._id)} className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-green-700 bg-green-100 rounded-lg hover:bg-green-200 transition-colors">
                      <LessonIcon/> Materi
                  </button>
                  <button onClick={() => handleEdit(course)} className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-indigo-700 bg-indigo-100 rounded-lg hover:bg-indigo-200 transition-colors">
                      <EditIcon/> Edit
                  </button>
                  <button onClick={() => handleDeleteClick(course)} className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-red-700 bg-red-100 rounded-lg hover:bg-red-200 transition-colors">
                      <DeleteIcon/> Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
            
          {/* Pesan jika tidak ada hasil */}
          {filteredCourses.length === 0 && !loading && (
            <div className="text-center py-10 px-4">
              <p className="text-gray-600 font-semibold">Tidak Ada Kursus Ditemukan</p>
              <p className="text-sm text-gray-500 mt-1">Coba ubah kata kunci pencarian atau buat kursus baru.</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Modal Konfirmasi Hapus */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-sm m-4">
            <h3 className="text-lg font-bold text-gray-900">Konfirmasi Hapus</h3>
            <p className="mt-2 text-sm text-gray-600">
              Anda yakin ingin menghapus kursus <span className="font-semibold">{courseToDelete?.title}</span>? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="mt-6 flex justify-end space-x-3">
              <button onClick={() => setShowDeleteModal(false)} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Batal</button>
              <button onClick={confirmDelete} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">Ya, Hapus</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseManagementPage;