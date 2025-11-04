import axios from 'axios';

// Konfigurasi instance axios.
// Pastikan baseURL menunjuk ke server backend Anda.
  const api = axios.create({
    baseURL: process.env.REACT_APP_API_BASE_URL, // Sesuaikan jika port backend Anda berbeda
    withCredentials: true, // PENTING: agar cookie (berisi token JWT) bisa dikirim
  });

// Fungsi untuk mendapatkan semua postingan
export const getAllPosts = async () => {
  const response = await api.get('/forum');
  return response.data;
};

// Fungsi untuk mendapatkan satu postingan
export const getPostById = async (postId) => {
  const response = await api.get(`/forum/${postId}`);
  return response.data;
};

// Fungsi untuk membuat postingan baru
export const createPost = async (postData) => {
  const response = await api.post('/forum', postData);
  return response.data;
};

// Fungsi untuk memperbarui postingan
export const updatePost = async (postId, postData) => {
  const response = await api.put(`/forum/${postId}`, postData);
  return response.data;
};

// Fungsi untuk menghapus postingan
export const deletePost = async (postId) => {
  const response = await api.delete(`/forum/${postId}`);
  return response.data;
};

// Fungsi untuk mengirim komentar baru
export const addComment = async (postId, commentData) => {
  const response = await api.post(`/forum/${postId}/comments`, commentData);
  return response.data;
};

// FUNGSI BARU UNTUK MENGEDIT KOMENTAR
export const updateComment = async (postId, commentId, commentData) => {
  const response = await api.put(`/forum/${postId}/comments/${commentId}`, commentData);
  return response.data;
};

// FUNGSI BARU UNTUK MENGHAPUS KOMENTAR
export const deleteComment = async (postId, commentId) => {
  const response = await api.delete(`/forum/${postId}/comments/${commentId}`);
  return response.data;
};

// Fungsi untuk mengirim vote
export const voteOnPost = async (postId, voteType) => {
  // voteType adalah 'up' atau 'down'
  const response = await api.post(`/forum/${postId}/vote`, { voteType });
  return response.data;
};