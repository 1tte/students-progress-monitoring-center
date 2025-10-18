import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  getPostById, 
  deletePost, 
  addComment, 
  updateComment, 
  deleteComment, 
  voteOnPost 
} from '../../api/forumApi';

// Impor Markdown Renderer dan Ikon
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { 
  FaArrowUp, 
  FaArrowDown, 
  FaEdit, 
  FaTrash, 
  FaUserCircle, 
  FaClock, 
  FaCommentDots 
} from 'react-icons/fa';

// Helper function untuk format waktu relatif
const formatDistanceToNow = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);

    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " tahun yang lalu";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " bulan yang lalu";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " hari yang lalu";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " jam yang lalu";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " menit yang lalu";
    return "beberapa detik yang lalu";
};

const PostDetailPage = () => {
  const { user } = useAuth();
  const { postId } = useParams();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingCommentText, setEditingCommentText] = useState('');

  const fetchPost = useCallback(async () => {
    try {
      // Tidak perlu setLoading(true) di sini karena sudah diatur di luar
      const data = await getPostById(postId);
      setPost(data);
    } catch (err) {
      setError('Postingan tidak ditemukan atau terjadi kesalahan.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    fetchPost();
  }, [fetchPost]);

  const handleDeletePost = async () => {
    if (window.confirm('Apakah Anda yakin ingin menghapus postingan ini?')) {
      try {
        await deletePost(post._id);
        alert('Postingan berhasil dihapus.');
        navigate('/forum');
      } catch (err) {
        alert('Gagal menghapus postingan.');
        console.error(err);
      }
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      await addComment(post._id, { text: commentText });
      setCommentText('');
      fetchPost();
    } catch (err) {
      alert('Gagal mengirim komentar.');
      console.error(err);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (window.confirm('Anda yakin ingin menghapus komentar ini?')) {
      try {
        await deleteComment(post._id, commentId);
        fetchPost();
      } catch (err) {
        alert('Gagal menghapus komentar.');
        console.error(err);
      }
    }
  };
  
  const handleStartEdit = (comment) => {
    setEditingCommentId(comment._id);
    setEditingCommentText(comment.text);
  };
  
  const handleUpdateComment = async (e) => {
    e.preventDefault();
    try {
      await updateComment(post._id, editingCommentId, { text: editingCommentText });
      setEditingCommentId(null);
      setEditingCommentText('');
      fetchPost();
    } catch (err) {
      alert('Gagal memperbarui komentar.');
      console.error(err);
    }
  };

  const handleVote = async (direction) => {
    if (!user) {
      alert('Anda harus login untuk memberikan vote.');
      return;
    }
    try {
      const updatedPost = await voteOnPost(post._id, direction);
      setPost(updatedPost);
    } catch (err) {
      alert('Gagal memberikan vote.');
      console.error(err);
    }
  };

  if (loading) return <div className="text-center mt-8 text-xl">Memuat postingan...</div>;
  if (error) return <div className="text-center mt-8 text-red-600 font-semibold">{error}</div>;
  if (!post) return null;

  const canModifyPost = user && (user.role === 'admin' || user.role === 'guru' || (user.role === 'siswa' && post.author === user._id));
  const canComment = user && user.role !== 'orangtua';
  const isAdmin = user && user.role === 'admin';

  const voteCount = (post.upvotes?.length || 0) - (post.downvotes?.length || 0);
  const userHasUpvoted = user && post.upvotes?.includes(user._id);
  const userHasDownvoted = user && post.downvotes?.includes(user._id);

  return (
    <div className="container mx-auto">
      <Link to="/forum" className="text-blue-500 hover:underline mb-4 inline-block">&larr; Kembali ke Forum</Link>
      
      <div className="bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden">
        <div className="flex flex-col sm:flex-row">
          {/* Kolom Kiri: Voting & Statistik */}
          <div className="w-full sm:w-24 flex-shrink-0 bg-gray-50 p-4 flex sm:flex-col items-center justify-center sm:justify-start space-y-0 sm:space-y-2 space-x-4 sm:space-x-0 border-b sm:border-r">
            <button 
              onClick={() => handleVote('up')} 
              className={`transition-colors ${userHasUpvoted ? 'text-green-500' : 'text-gray-400 hover:text-green-500'}`}
            >
              <FaArrowUp size={24} />
            </button>
            <span className="text-2xl font-bold text-gray-700">{voteCount}</span>
            <button 
              onClick={() => handleVote('down')} 
              className={`transition-colors ${userHasDownvoted ? 'text-red-500' : 'text-gray-400 hover:text-red-500'}`}
            >
              <FaArrowDown size={24} />
            </button>
            <div className="pt-0 sm:pt-4 text-center">
                <div className="text-lg font-bold text-gray-700">{post.comments?.length || 0}</div>
                <div className="text-xs text-gray-500">Komentar</div>
            </div>
          </div>

          {/* Kolom Kanan: Konten Utama */}
          <div className="flex-grow p-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{post.title}</h1>
            <div className="flex flex-wrap items-center text-sm text-gray-500 mb-4 border-b pb-4">
              <div className="flex items-center mr-4 mb-2 sm:mb-0">
                <FaUserCircle className="mr-2" />
                <span>Diposting oleh <strong>{post.authorName}</strong></span>
              </div>
              <div className="flex items-center">
                <FaClock className="mr-2" />
                <span>{formatDistanceToNow(post.createdAt)}</span>
              </div>
            </div>

            <div className="prose max-w-none">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
            </div>

            {canModifyPost && (
              <div className="flex items-center space-x-4 mt-6 border-t pt-4">
                <Link to={`/forum/posts/${post._id}/edit`} className="flex items-center text-sm text-blue-500 hover:underline">
                  <FaEdit className="mr-1"/> Edit
                </Link>
                <button onClick={handleDeletePost} className="flex items-center text-sm text-red-500 hover:underline">
                  <FaTrash className="mr-1"/> Hapus
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bagian Komentar */}
      <div className="bg-white rounded-lg shadow-xl border border-gray-200 mt-8 p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center"><FaCommentDots className="mr-3"/> {post.comments?.length || 0} Komentar</h2>
        
        {canComment && (
          <form onSubmit={handleCommentSubmit} className="mb-6">
            <textarea
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
              placeholder="Tinggalkan komentar Anda di sini..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              rows="3"
            />
            <button type="submit" className="mt-2 bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg shadow-md transition-transform transform hover:scale-105">
              Kirim
            </button>
          </form>
        )}

        <div className="space-y-4">
          {post.comments && post.comments.length > 0 ? (
            post.comments.map((comment) => (
              <div key={comment._id} className="flex space-x-3">
                <FaUserCircle size={24} className="text-gray-400 mt-1 flex-shrink-0" />
                <div className="flex-grow bg-gray-50 p-3 rounded-lg border">
                  <div className="flex justify-between items-center">
                    <p className="font-semibold text-gray-800">{comment.authorName}</p>
                    <small className="text-gray-500">{formatDistanceToNow(comment.createdAt)}</small>
                  </div>
                  {editingCommentId === comment._id ? (
                    <form onSubmit={handleUpdateComment} className="my-2">
                      <textarea
                        value={editingCommentText}
                        onChange={(e) => setEditingCommentText(e.target.value)}
                        className="w-full p-2 border rounded"
                      />
                      <div className="mt-2">
                        <button type="submit" className="text-xs bg-green-500 text-white py-1 px-2 rounded">Simpan</button>
                        <button type="button" onClick={() => setEditingCommentId(null)} className="text-xs ml-2">Batal</button>
                      </div>
                    </form>
                  ) : (
                    <div className="prose prose-sm max-w-none mt-1">
                       <ReactMarkdown remarkPlugins={[remarkGfm]}>{comment.text}</ReactMarkdown>
                    </div>
                  )}
                  {isAdmin && editingCommentId !== comment._id && (
                    <div className="flex space-x-3 text-xs mt-2">
                      <button onClick={() => handleStartEdit(comment)} className="text-blue-500 hover:underline">Edit</button>
                      <button onClick={() => handleDeleteComment(comment._id)} className="text-red-500 hover:underline">Hapus</button>
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <p className="text-center text-gray-500 py-4">Belum ada komentar.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default PostDetailPage;