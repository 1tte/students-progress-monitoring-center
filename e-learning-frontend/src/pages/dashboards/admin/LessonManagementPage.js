import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../../api/api';

const LessonManagementPage = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [lessons, setLessons] = useState([]);
  const [courseTitle, setCourseTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({ title: '', content: '', image: null });
  const [editingLesson, setEditingLesson] = useState(null);
  
  useEffect(() => {
    fetchCourseDetails();
    fetchLessons();
  }, [courseId]);

  const fetchCourseDetails = async () => {
    try {
      const response = await api.get(`/courses/${courseId}`);
      setCourseTitle(response.data.title);
    } catch (err) {
      console.error("Gagal mengambil detail kursus:", err);
    }
  };

  const fetchLessons = async () => {
    try {
      const response = await api.get(`/courses/${courseId}/lessons`);
      setLessons(response.data);
    } catch (err) {
      setError("Gagal mengambil materi kursus.");
      console.error("Failed to fetch lessons:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  
  const handleFileChange = (e) => {
    setFormData({ ...formData, image: e.target.files[0] });
  };

  const handleCreateOrUpdate = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append('title', formData.title);
    data.append('content', formData.content);
    if (formData.image) {
      data.append('image', formData.image);
    }
    try {
      if (editingLesson) {
        await api.put(`/courses/${courseId}/lessons/${editingLesson._id}`, data);
        setEditingLesson(null);
      } else {
        await api.post(`/courses/${courseId}/lessons`, data);
      }
      setFormData({ title: '', content: '', image: null });
      fetchLessons();
    } catch (err) {
      alert('Gagal menyimpan materi.');
      console.error("Failed to save lesson:", err);
    }
  };

  const handleEdit = (lesson) => {
    setEditingLesson(lesson);
    setFormData({ title: lesson.title, content: lesson.content, image: null });
  };

  const handleDelete = async (lessonId) => {
    if (window.confirm("Yakin ingin menghapus materi ini?")) {
      try {
        await api.delete(`/courses/${courseId}/lessons/${lessonId}`);
        fetchLessons();
      } catch (err) {
        alert('Gagal menghapus materi.');
        console.error("Failed to delete lesson:", err);
      }
    }
  };

  if (loading) return <div>Memuat materi...</div>;
  if (error) return <div className="p-4 text-red-700 bg-red-100 rounded-lg">{error}</div>;

  return (
    <div className="p-8 font-sans bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <button onClick={() => navigate(-1)} className="mb-6 px-4 py-2 bg-gray-100 text-gray-800 rounded-lg border border-gray-300 shadow-sm hover:bg-gray-200 transition-colors duration-200">
          &larr; Kembali
        </button>
        
        <h3 className="text-3xl font-bold text-gray-900 mb-6">Manajemen Materi untuk Kursus: <strong>{courseTitle || '...'}</strong></h3>
        
        {/* Formulir */}
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200 mb-6">
          <h4 className="text-xl font-semibold text-gray-800 mb-4">{editingLesson ? 'Edit Materi' : 'Tambah Materi Baru'}</h4>
          <form onSubmit={handleCreateOrUpdate} encType="multipart/form-data" className="flex flex-col gap-4">
            <input 
              type="text" 
              name="title" 
              value={formData.title} 
              onChange={handleChange} 
              placeholder="Judul Materi" 
              required 
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            <textarea 
              name="content" 
              value={formData.content} 
              onChange={handleChange} 
              placeholder="Konten Materi" 
              required 
              rows="4"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            <input type="file" name="image" onChange={handleFileChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
            
            <div className="flex gap-4">
              <button 
                type="submit" 
                className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg shadow-md hover:bg-blue-700 transition-colors duration-200"
              >
                {editingLesson ? 'Simpan Perubahan' : 'Tambah Materi'}
              </button>
              {editingLesson && (
                <button 
                  type="button" 
                  onClick={() => setEditingLesson(null)} 
                  className="px-6 py-3 bg-gray-100 text-gray-800 font-medium rounded-lg border border-gray-300 shadow-sm hover:bg-gray-200 transition-colors duration-200"
                >
                  Batal
                </button>
              )}
            </div>
          </form>
        </div>
        
        {/* Daftar Materi */}
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <h4 className="text-xl font-semibold text-gray-800 mb-4">Daftar Materi</h4>
          {lessons.length > 0 ? (
            <ul className="space-y-4">
              {lessons.map(lesson => (
                <li key={lesson._id} className="p-4 bg-gray-50 rounded-lg border border-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <strong className="block text-lg font-semibold text-gray-900">{lesson.title}</strong>
                    <p className="mt-1 text-gray-700">{lesson.content}</p>
                    {lesson.image && <img src={`http://localhost:5000${lesson.image}`} alt={lesson.title} className="w-full md:w-64 h-auto rounded-lg mt-4" />}
                  </div>
                  <div className="flex-shrink-0 flex gap-2">
                    <button onClick={() => handleEdit(lesson)} className="px-4 py-2 text-sm text-blue-600 rounded-lg hover:bg-blue-50 transition-colors">Edit</button>
                    <button onClick={() => handleDelete(lesson._id)} className="px-4 py-2 text-sm text-red-600 rounded-lg hover:bg-red-50 transition-colors">Hapus</button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500">Belum ada materi pelajaran untuk kursus ini.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default LessonManagementPage;