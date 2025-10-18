import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PostForm from '../../components/forum/PostForm';
import { getPostById, updatePost } from '../../api/forumApi'; // <-- Ganti import

const EditPostPage = () => {
  const { postId } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const data = await getPostById(postId);
        setPost(data);
      } catch (error) {
        console.error(error);
        alert('Gagal memuat data postingan.');
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [postId]);

  const handleEditPost = async (postData) => {
    try {
      await updatePost(postId, postData);
      alert('Postingan berhasil diperbarui!');
      navigate(`/forum/posts/${postId}`);
    } catch (error) {
      alert('Gagal memperbarui postingan.');
      console.error(error);
    }
  };

  if (loading) return <div>Memuat data...</div>;
  if (!post) return <div>Postingan tidak ditemukan.</div>;

  return (
    <div>
      <h1>Edit Postingan</h1>
      <PostForm
        onSubmit={handleEditPost}
        initialData={post}
        isEditing={true}
      />
    </div>
  );
};

export default EditPostPage;