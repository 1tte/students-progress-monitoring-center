import React, { useState } from 'react';

/**
 * --- REAL API FUNCTION ---
 * Ini adalah fungsi API sesungguhnya yang Anda berikan.
 * Fungsi ini membuat panggilan jaringan ke backend Anda.
 * * CATATAN PENTING:
 * Ini TIDAK AKAN berfungsi di dalam 'Preview' Canvas ini karena:
 * 1. `process.env.REACT_APP_API_BASE_URL` tidak terdefinisi di sini.
 * 2. Masalah CORS (Browser akan memblokir permintaan dari domain ini ke localhost).
 * 3. Masalah Autentikasi (Cookie 'credentials' tidak akan cocok).
 *
 * Anda harus menggunakan kode ini di lingkungan pengembangan LOKAL Anda.
 */
const createPost = async (postData) => {
  // URL ini didasarkan pada konfigurasi .env Anda:
  const API_URL = 'http://192.168.1.18:5000/api/forum';

  // Cek ini akan gagal di Canvas dan memberikan error yang jelas
  if (!API_URL) {
    throw new Error("Variabel API_URL (.env) tidak ditemukan. Harap atur di proyek lokal Anda.");
  }

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    // Opsi ini setara dengan `withCredentials: true` di axios,
    // penting agar browser mengirim cookie otentikasi ke backend.
    credentials: 'include',
    body: JSON.stringify(postData),
  });

  // Kita perlu membaca respons sebagai JSON untuk mendapatkan data atau pesan error.
  const responseData = await response.json();

  if (!response.ok) {
    // Jika respons tidak sukses (misal: status 400, 403, 500),
    // kita lemparkan error dengan pesan dari server.
    throw new Error(responseData.message || 'Gagal membuat postingan. Terjadi kesalahan pada server.');
  }

  return responseData;
};


/**
 * --- PostForm COMPONENT ---
 * Komponen ini sekarang sepenuhnya dikendalikan oleh komponen induk (App).
 * Ia tidak lagi mengelola state-nya sendiri.
 */
const PostForm = ({ 
  postData, 
  onDataChange, 
  onSubmit, 
  onCancel, 
  isEditing = false, 
  isSubmitting, 
  error 
}) => {

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(); // Logika validasi dan submit sekarang ditangani oleh induk
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-lg shadow-lg w-full max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
        {isEditing ? 'Edit Postingan' : 'Buat Postingan Baru'}
      </h2>

      {/* Menampilkan error validasi atau error submit */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4" role="alert">
          <span className="block sm:inline">{error}</span>
        </div>
      )}

      {/* Input Judul */}
      <div className="mb-6">
        <label htmlFor="title" className="block text-gray-700 text-sm font-bold mb-2">
          Judul
        </label>
        <input
          type="text"
          id="title"
          placeholder="Contoh: Bagaimana cara menggunakan React Hooks?"
          value={postData.title}
          onChange={(e) => onDataChange('title', e.target.value)}
          disabled={isSubmitting}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow disabled:bg-gray-100"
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
          value={postData.content}
          onChange={(e) => onDataChange('content', e.target.value)}
          rows="10"
          disabled={isSubmitting}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow disabled:bg-gray-100"
        />
      </div>

      {/* Tombol Aksi */}
      <div className="flex items-center justify-end space-x-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg shadow-md transition-transform transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Mengirim...' : (isEditing ? 'Simpan Perubahan' : 'Kirim Postingan')}
        </button>
      </div>
    </form>
  );
};


/**
 * --- App COMPONENT ---
 * Ini adalah komponen utama yang menggantikan 'CreatePostPage'.
 * Ini mengelola semua state dan logika aplikasi.
 */
export default function App() {
  const [postData, setPostData] = useState({ title: '', content: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null); // Untuk error validasi & submit
  const [submittedPost, setSubmittedPost] = useState(null); // Untuk menampilkan pesan sukses

  // Fungsi untuk memperbarui state form
  const handleDataChange = (field, value) => {
    setPostData(prevData => ({
      ...prevData,
      [field]: value,
    }));
  };

  // Fungsi untuk membersihkan form dan pesan
  const resetForm = () => {
    setPostData({ title: '', content: '' });
    setError(null);
    setIsSubmitting(false);
    setSubmittedPost(null);
  };

  // Fungsi yang dipanggil saat form di-submit
  const handleCreatePost = async () => {
    setError(null); // Hapus error sebelumnya

    // 1. Validasi
    if (!postData.title.trim() || !postData.content.trim()) {
      setError('Judul dan konten tidak boleh kosong!');
      return;
    }

    // 2. Mulai proses submit
    setIsSubmitting(true);
    try {
      // 3. Panggil API (sekarang menggunakan fungsi API sesungguhnya)
      const newPost = await createPost(postData);
      
      // 4. Tampilkan pesan sukses
      setSubmittedPost(newPost);
      setPostData({ title: '', content: '' }); // Kosongkan form setelah berhasil
      console.log('Postingan berhasil dibuat!', newPost);

    } catch (err) {
      // 5. Tangani error dari API (sekarang error sesungguhnya)
      setError(err.message || 'Gagal membuat postingan.');
      console.error('Error creating post:', err);
    } finally {
      // 6. Selesaikan proses submit
      setIsSubmitting(false);
    }
  };

  // Render logic
  return (
    <div className="bg-gray-100 min-h-screen py-8 sm:py-12">
      <div className="container mx-auto px-4">
        
        {/* Tampilkan pesan sukses jika ada */}
        {submittedPost ? (
          <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-2xl mx-auto text-center">
            <h2 className="text-2xl font-bold mb-4 text-green-600">Postingan Berhasil Dibuat!</h2>
            <p className="text-gray-700 mb-2"><strong>Judul:</strong> {submittedPost.title}</p>
            <p className="text-gray-700 mb-6"><strong>ID Postingan:</strong> {submittedPost._id}</p>
            <button
              onClick={resetForm} // Tombol untuk membuat postingan baru
              className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg shadow-md transition-transform transform hover:scale-105"
            >
              Buat Postingan Baru
            </button>
          </div>
        ) : (
          // Jika tidak, tampilkan form
          <PostForm
            postData={postData}
            onDataChange={handleDataChange}
            onSubmit={handleCreatePost}
            onCancel={resetForm}
            isEditing={false}
            isSubmitting={isSubmitting}
            error={error}
          />
        )}

      </div>
    </div>
  );
}

