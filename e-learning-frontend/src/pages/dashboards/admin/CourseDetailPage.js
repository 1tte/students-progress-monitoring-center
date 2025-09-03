import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../../api/api';

const CourseDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const courseResponse = await api.get(`/courses/${id}`);
        setCourse(courseResponse.data);

        const lessonsResponse = await api.get(`/courses/${id}/lessons`);
        setLessons(lessonsResponse.data);
      } catch (err) {
        setError("Gagal memuat detail kursus atau materi.");
        console.error("Failed to fetch data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) {
    return <div>Memuat detail kursus...</div>;
  }

  if (error) {
    return <div className="p-4 text-red-700 bg-red-100 rounded-lg">{error}</div>;
  }

  if (!course) {
    return <div>Kursus tidak ditemukan.</div>;
  }

  return (
    <div className="p-8 font-sans bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <button onClick={() => navigate(-1)} className="mb-6 px-4 py-2 bg-gray-100 text-gray-800 rounded-lg border border-gray-300 shadow-sm hover:bg-gray-200 transition-colors duration-200">
          &larr; Kembali
        </button>
        
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200 mb-6">
          <h3 className="text-3xl font-bold text-gray-900 mb-2">{course.title}</h3>
          <p className="text-gray-600 mb-4">Oleh: <span className="font-medium text-blue-600">{course.instructor?.name || 'N/A'}</span></p>
          <p className="text-gray-700">{course.description}</p>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <h4 className="text-xl font-semibold text-gray-800 mb-4">Materi Pembelajaran</h4>
          {lessons.length > 0 ? (
            <ul className="space-y-6">
              {lessons.map(lesson => (
                <li key={lesson._id} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <strong className="block text-lg font-semibold text-gray-900 mb-1">{lesson.title}</strong>
                  <p className="text-gray-700 mb-4">{lesson.content}</p>
                  {lesson.image && <img src={`http://localhost:5000${lesson.image}`} alt={lesson.title} className="w-full h-auto rounded-lg mt-4" />}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500">Belum ada materi pelajaran untuk kursus ini.</p>
          )}
        </div>
        
        <hr className="my-8 border-gray-200" />
        
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <h4 className="text-xl font-semibold text-gray-800 mb-4">Tugas</h4>
          <p className="text-gray-500">
            Tugas-tugas untuk kursus ini akan ditampilkan di sini.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CourseDetailPage;