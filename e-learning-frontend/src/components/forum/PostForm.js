import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const PostForm = ({ onSubmit, initialData = { title: '', content: '' }, isEditing = false }) => {
  const [title, setTitle] = useState(initialData.title || '');
  const [content, setContent] = useState(initialData.content || '');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    // Validasi ini lebih baik karena .trim() menghapus spasi di awal dan akhir
    if (!title.trim() || !content.trim()) {
      alert('Judul dan konten tidak boleh kosong!');
      return;
    }
    onSubmit({ title, content });
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Input Judul */}
      <div className="mb-6">
        <label htmlFor="title" className="block text-gray-700 text-sm font-bold mb-2">
          Judul
        </label>
        <input
          type="text"
          id="title"
          placeholder="Contoh: Bagaimana cara menggunakan React Hooks?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
        />
      </div>

      {/* Input Konten */}
      <div className="mb-6">
        <label htmlFor="content" className="block text-gray-700 text-sm font-bold mb-2">
          Konten
        </label>
        <textarea
          id="content"
          placeholder="Jelaskan pertanyaan atau topik Anda secara mendetail di sini..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows="10"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
        />
      </div>

      {/* Tombol Aksi */}
      <div className="flex items-center justify-end space-x-4">
        <button
          type="button"
          onClick={() => navigate('/forum')}
          className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg transition-colors"
        >
          Batal
        </button>
        <button
          type="submit"
          className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg shadow-md transition-transform transform hover:scale-105"
        >
          {isEditing ? 'Simpan Perubahan' : 'Kirim Postingan'}
        </button>
      </div>
    </form>
  );
};

export default PostForm;