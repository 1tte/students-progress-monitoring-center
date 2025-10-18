import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getAllPosts } from '../../api/forumApi';
import { 
  FaPlus, 
  FaComments, 
  FaUserCircle, 
  FaClock, 
  FaFire, 
  FaQuestionCircle,
  FaSearch,
  FaArrowUp,
  FaArrowDown,
  FaEye,
  FaTags,
  FaRegCommentDots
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

// Component untuk statistik post
const PostStats = ({ post }) => {
  const votes = (post.upvotes?.length || 0) - (post.downvotes?.length || 0);
  const comments = post.comments?.length || 0;
  const hasAnswers = comments > 0;

  return (
    <div className="flex flex-col items-center justify-center space-y-3 p-4 bg-gradient-to-b from-gray-50 to-gray-100 rounded-l-xl border-r border-gray-200 min-w-[90px]">
      <div className="flex flex-col items-center">
        <div className={`text-lg font-bold ${votes > 0 ? 'text-green-600' : votes < 0 ? 'text-red-500' : 'text-gray-700'}`}>
          {votes}
        </div>
        <div className="text-xs text-gray-500 font-medium">votes</div>
      </div>
      
      <div className="flex flex-col items-center">
        <div className={`text-lg font-bold ${hasAnswers ? 'text-blue-600' : 'text-gray-400'}`}>
          {comments}
        </div>
        <div className="text-xs text-gray-500 font-medium flex items-center">
          <FaRegCommentDots className="mr-1 text-xs"/>
          jawaban
        </div>
      </div>
      
      {hasAnswers && (
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
      )}
    </div>
  );
};

// Component untuk tag kategori (jika ada)
const CategoryTag = ({ category }) => {
  const categoryColors = {
    'umum': 'bg-blue-100 text-blue-800',
    'bantuan': 'bg-yellow-100 text-yellow-800',
    'diskusi': 'bg-purple-100 text-purple-800',
    'pengumuman': 'bg-red-100 text-red-800',
    'default': 'bg-gray-100 text-gray-800'
  };

  return (
    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${categoryColors[category] || categoryColors.default}`}>
      <FaTags className="mr-1 text-xs"/>
      {category || 'Umum'}
    </span>
  );
};

const ForumPage = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('terbaru');
  const [searchFocused, setSearchFocused] = useState(false);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const data = await getAllPosts();
        setPosts(data);
      } catch (err) {
        setError('Gagal memuat postingan. Coba lagi nanti.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const canCreate = user && ['admin', 'guru', 'siswa'].includes(user.role);

  const displayedPosts = useMemo(() => {
    let filtered = [...posts];

    if (activeFilter === 'tak terjawab') {
      filtered = filtered.filter(post => !post.comments || post.comments.length === 0);
    }
    
    switch (activeFilter) {
      case 'populer':
        filtered.sort((a, b) => {
          const scoreA = (a.upvotes?.length || 0) - (a.downvotes?.length || 0);
          const scoreB = (b.upvotes?.length || 0) - (b.downvotes?.length || 0);
          return scoreB - scoreA;
        });
        break;
      case 'terbaru':
      default:
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
    }

    if (searchTerm) {
      return filtered.filter(post => 
        post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.authorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.content.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return filtered;
  }, [posts, activeFilter, searchTerm]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
              <p className="text-gray-600 text-lg">Memuat postingan...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center bg-white p-8 rounded-xl shadow-lg border border-red-200">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaQuestionCircle className="text-red-500 text-2xl"/>
              </div>
              <p className="text-red-600 text-lg font-semibold">{error}</p>
              <button 
                onClick={() => window.location.reload()} 
                className="mt-4 px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                Coba Lagi
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const filterButtons = [
    { key: 'terbaru', label: 'Terbaru', icon: <FaClock />, color: 'blue' },
    { key: 'populer', label: 'Populer', icon: <FaFire />, color: 'blue' },
    { key: 'tak terjawab', label: 'Tak Terjawab', icon: <FaQuestionCircle />, color: 'blue' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8">
        {/* Hero Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mb-6 shadow-lg">
            <FaComments className="text-white text-3xl"/>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            Forum Diskusi
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Tempat berbagi pengetahuan, bertanya, dan berdiskusi dengan komunitas pembelajaran
          </p>
        </div>

        {/* Action Bar */}
        <div className="flex flex-col lg:flex-row justify-between items-center mb-8 space-y-4 lg:space-y-0">
          {/* Search Bar */}
          <div className={`relative w-full lg:w-1/2 transition-all duration-300 ${searchFocused ? 'scale-105' : ''}`}>
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FaSearch className={`text-gray-400 transition-colors ${searchFocused ? 'text-blue-500' : ''}`}/>
            </div>
            <input
              type="text"
              placeholder="Cari postingan, penulis, atau konten..."
              className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-300 shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            )}
          </div>
          
          {/* Filter Buttons */}
          <div className="flex items-center space-x-2 bg-white p-2 rounded-xl shadow-lg border border-gray-200">
            {filterButtons.map(btn => (
              <button
                key={btn.key}
                onClick={() => setActiveFilter(btn.key)}
                className={`flex items-center px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 ${
                  activeFilter === btn.key 
                  ? `bg-gradient-to-r from-${btn.color}-500 to-${btn.color}-600 text-white shadow-lg` 
                  : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <span className="mr-2">{btn.icon}</span>
                {btn.label}
              </button>
            ))}
          </div>

          {/* Create Post Button */}
          {canCreate && (
            <Link 
              to="/forum/new" 
              className="flex items-center bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg transition-all duration-300 transform hover:scale-105 hover:shadow-xl"
            >
              <FaPlus className="mr-2" /> Buat Postingan
            </Link>
          )}
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 hover:shadow-xl transition-shadow">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                <FaComments className="text-blue-600 text-xl"/>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{posts.length}</p>
                <p className="text-gray-600 text-sm">Total Postingan</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 hover:shadow-xl transition-shadow">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
                <FaRegCommentDots className="text-green-600 text-xl"/>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">
                  {posts.filter(post => post.comments?.length > 0).length}
                </p>
                <p className="text-gray-600 text-sm">Terjawab</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 hover:shadow-xl transition-shadow">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mr-4">
                <FaQuestionCircle className="text-yellow-600 text-xl"/>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">
                  {posts.filter(post => !post.comments || post.comments.length === 0).length}
                </p>
                <p className="text-gray-600 text-sm">Menunggu Jawaban</p>
              </div>
            </div>
          </div>
        </div>

        {/* Posts List */}
        <div className="space-y-4">
          {displayedPosts.length > 0 ? (
            displayedPosts.map((post, index) => (
              <div 
                key={post._id} 
                className="bg-white rounded-xl shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 overflow-hidden"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex">
                  <PostStats post={post} />
                  
                  <div className="flex-grow p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-grow">
                        <h2 className="text-xl font-bold text-gray-800 hover:text-blue-600 transition-colors mb-2 leading-tight">
                          <Link 
                            to={`/forum/posts/${post._id}`}
                            className="hover:underline"
                          >
                            {post.title}
                          </Link>
                        </h2>
                        <CategoryTag category={post.category} />
                      </div>
                    </div>
                    
                    <p className="text-gray-600 mb-4 leading-relaxed">
                      {post.content.substring(0, 200)}
                      {post.content.length > 200 && (
                        <span className="text-blue-500 font-medium">... baca selengkapnya</span>
                      )}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <div className="flex items-center bg-gray-100 px-3 py-1 rounded-full">
                          <FaUserCircle className="mr-2 text-blue-500"/>
                          <span className="font-medium">{post.authorName}</span>
                        </div>
                        <div className="flex items-center">
                          <FaClock className="mr-1 text-gray-400"/>
                          <span>{formatDistanceToNow(post.createdAt)}</span>
                        </div>
                      </div>
                      
                      <Link 
                        to={`/forum/posts/${post._id}`}
                        className="flex items-center text-blue-600 hover:text-blue-800 font-medium transition-colors"
                      >
                        Baca Diskusi →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-16">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <FaSearch className="text-gray-400 text-3xl"/>
              </div>
              <h3 className="text-xl font-semibold text-gray-600 mb-2">
                {searchTerm ? 'Tidak ada hasil pencarian' : 'Belum ada postingan'}
              </h3>
              <p className="text-gray-500 mb-6">
                {searchTerm 
                  ? `Coba gunakan kata kunci yang berbeda untuk "${searchTerm}"`
                  : 'Jadilah yang pertama untuk memulai diskusi di forum ini'
                }
              </p>
              {!searchTerm && canCreate && (
                <Link 
                  to="/forum/new"
                  className="inline-flex items-center bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                >
                  <FaPlus className="mr-2" />
                  Buat Postingan Pertama
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForumPage;