import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getAllPosts } from '../../api/forumApi';
import { 
  FaPlus, FaComments, FaUserCircle, FaClock, FaFire, 
  FaQuestionCircle, FaSearch, FaTags, FaRegCommentDots
} from 'react-icons/fa';

// --- HELPER & KONSTANTA (Didefinisikan di luar komponen) ---

// Fungsi helper untuk format waktu relatif
const formatDistanceToNow = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);

  let interval = seconds / 31536000;
  if (interval > 1) return `${Math.floor(interval)} tahun lalu`;
  interval = seconds / 2592000;
  if (interval > 1) return `${Math.floor(interval)} bulan lalu`;
  interval = seconds / 86400;
  if (interval > 1) return `${Math.floor(interval)} hari lalu`;
  interval = seconds / 3600;
  if (interval > 1) return `${Math.floor(interval)} jam lalu`;
  interval = seconds / 60;
  if (interval > 1) return `${Math.floor(interval)} menit lalu`;
  return "beberapa detik lalu";
};

// Objek konstanta untuk filter
const FILTERS = {
  TERBARU: 'terbaru',
  POPULER: 'populer',
  TAK_TERJAWAB: 'tak terjawab',
};

// Definisi tombol filter di luar komponen agar tidak dibuat ulang setiap render
const filterButtons = [
  { key: FILTERS.TERBARU, label: 'Terbaru', icon: <FaClock />, color: 'blue' },
  { key: FILTERS.POPULER, label: 'Populer', icon: <FaFire />, color: 'red' },
  { key: FILTERS.TAK_TERJAWAB, label: 'Tak Terjawab', icon: <FaQuestionCircle />, color: 'yellow' },
];

// --- SUB-KOMPONEN ---

// Komponen Skeleton Loader untuk UX saat loading
const SkeletonLoader = () => (
  <div className="space-y-4">
    {[...Array(3)].map((_, i) => (
      <div key={i} className="bg-white p-4 rounded-xl shadow-md animate-pulse">
        <div className="flex space-x-4">
          <div className="flex-shrink-0 w-20 h-24 bg-gray-200 rounded-md"></div>
          <div className="flex-1 space-y-4 py-1">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="space-y-2">
              <div className="h-3 bg-gray-200 rounded"></div>
              <div className="h-3 bg-gray-200 rounded w-5/6"></div>
            </div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    ))}
  </div>
);

// Komponen untuk Hero Header
const ForumHeader = () => (
  <div className="text-center mb-12">
    <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mb-6 shadow-lg">
      <FaComments className="text-white text-3xl" />
    </div>
    <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
      Forum Diskusi
    </h1>
    <p className="text-gray-600 text-lg max-w-2xl mx-auto">
      Tempat berbagi pengetahuan, bertanya, dan berdiskusi dengan komunitas.
    </p>
  </div>
);

// Komponen untuk Search Bar, Filter, dan Tombol Buat Postingan
const ActionBar = ({ searchTerm, setSearchTerm, activeFilter, setActiveFilter, canCreate }) => {
  const [searchFocused, setSearchFocused] = useState(false);

  // Pemetaan class Tailwind untuk menghindari string dinamis yang tidak aman saat build
  const getFilterButtonClasses = (btn) => {
    const isActive = activeFilter === btn.key;
    const colorClasses = {
      blue: 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg',
      red: 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg',
      yellow: 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-white shadow-lg',
    };
    return `flex items-center px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 ${
      isActive ? colorClasses[btn.color] : 'text-gray-600 hover:bg-gray-100'
    }`;
  };

  return (
    <div className="mb-8 space-y-4">
      {/* Search Bar */}
      <div className={`relative transition-all duration-300 ${searchFocused ? 'scale-105' : ''}`}>
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <FaSearch className={`text-gray-400 transition-colors ${searchFocused ? 'text-blue-500' : ''}`} />
        </div>
        <input
          type="text"
          placeholder="Cari postingan, penulis, atau konten..."
          className="w-full pl-12 pr-10 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-300 shadow-sm"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm('')}
            className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600"
            aria-label="Hapus teks pencarian"
          >
            ×
          </button>
        )}
      </div>
      
      {/* Layout mobile yang lebih rapi */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        {/* Filter Buttons */}
        <div className="flex items-center space-x-2 bg-white p-2 rounded-xl shadow-lg border border-gray-200 w-full sm:w-auto overflow-x-auto">
          {filterButtons.map(btn => (
            <button key={btn.key} onClick={() => setActiveFilter(btn.key)} className={getFilterButtonClasses(btn)}>
              <span className="mr-2">{btn.icon}</span>
              {btn.label}
            </button>
          ))}
        </div>

        {/* Create Post Button */}
        {canCreate && (
          <Link
            to="/forum/new"
            className="w-full sm:w-auto flex-shrink-0 flex items-center justify-center bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg transition-all duration-300 transform hover:scale-105"
          >
            <FaPlus className="mr-2" /> Buat Postingan
          </Link>
        )}
      </div>
    </div>
  );
};

// Komponen terpisah untuk Statistik
const StatsOverview = ({ posts }) => {
  // Gunakan useMemo untuk performa, menghindari kalkulasi ulang yang tidak perlu
  const answeredCount = useMemo(() => posts.filter(p => p.comments?.length > 0).length, [posts]);
  const unansweredCount = useMemo(() => posts.length - answeredCount, [posts, answeredCount]);

  const stats = [
    { label: 'Total Postingan', value: posts.length, icon: <FaComments />, color: 'blue' },
    { label: 'Terjawab', value: answeredCount, icon: <FaRegCommentDots />, color: 'green' },
    { label: 'Menunggu Jawaban', value: unansweredCount, icon: <FaQuestionCircle />, color: 'yellow' },
  ];
  
  // Perlu class lengkap agar Tailwind bisa mendeteksinya: bg-blue-100, text-blue-600, dll.
  const colorMap = {
    blue: { bg: 'bg-blue-100', text: 'text-blue-600' },
    green: { bg: 'bg-green-100', text: 'text-green-600' },
    yellow: { bg: 'bg-yellow-100', text: 'text-yellow-600' },
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {stats.map(stat => (
        <div key={stat.label} className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 hover:shadow-xl transition-shadow">
          <div className="flex items-center">
            <div className={`w-12 h-12 ${colorMap[stat.color].bg} rounded-lg flex items-center justify-center mr-4`}>
               {React.cloneElement(stat.icon, { className: `${colorMap[stat.color].text} text-xl` })}
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
              <p className="text-gray-600 text-sm">{stat.label}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

// Komponen untuk tag kategori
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

// Komponen untuk statistik di sisi kiri setiap post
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
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" title="Ada jawaban"></div>
      )}
    </div>
  );
};

// Komponen untuk satu item post
const PostItem = ({ post, index }) => (
  <div
    className="bg-white rounded-xl shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 overflow-hidden"
    style={{ animation: `fadeInUp 0.5s ${index * 0.05}s ease-out forwards`, opacity: 0 }}
  >
    <div className="flex">
      <PostStats post={post} />
      <div className="flex-grow p-6">
        <h2 className="text-xl font-bold text-gray-800 hover:text-blue-600 transition-colors mb-2 leading-tight">
          <Link to={`/forum/posts/${post._id}`} className="hover:underline">
            {post.title}
          </Link>
        </h2>
        {post.category && <CategoryTag category={post.category} />}
        <p className="text-gray-600 my-4 leading-relaxed line-clamp-2">
          {post.content}
        </p>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <div className="flex items-center bg-gray-100 px-3 py-1 rounded-full">
              <FaUserCircle className="mr-2 text-blue-500" />
              <span className="font-medium">{post.authorName || 'Anonim'}</span>
            </div>
            <div className="flex items-center">
              <FaClock className="mr-1 text-gray-400" />
              <span>{formatDistanceToNow(post.createdAt)}</span>
            </div>
          </div>
          <Link to={`/forum/posts/${post._id}`} className="flex-shrink-0 text-blue-600 hover:text-blue-800 font-medium transition-colors">
            Baca Diskusi →
          </Link>
        </div>
      </div>
    </div>
  </div>
);

// --- KOMPONEN UTAMA ---

const ForumPage = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState(FILTERS.TERBARU);

  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      try {
        const data = await getAllPosts();
        setPosts(data);
      } catch (err) {
        setError(err.message || 'Gagal memuat postingan. Coba lagi nanti.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const canCreate = user && ['admin', 'guru', 'siswa'].includes(user.role);

  const displayedPosts = useMemo(() => {
    let filtered = posts.filter(post => 
        post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (post.authorName && post.authorName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        post.content.toLowerCase().includes(searchTerm.toLowerCase())
    );

    switch (activeFilter) {
      case FILTERS.TAK_TERJAWAB:
        return filtered.filter(post => !post.comments || post.comments.length === 0);
      case FILTERS.POPULER:
        return [...filtered].sort((a, b) => {
          const scoreA = (a.upvotes?.length || 0) - (a.downvotes?.length || 0);
          const scoreB = (b.upvotes?.length || 0) - (b.downvotes?.length || 0);
          return scoreB - scoreA;
        });
      case FILTERS.TERBARU:
      default:
        return [...filtered].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
  }, [posts, activeFilter, searchTerm]);

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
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
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Tambahkan keyframes untuk animasi di CSS global atau file index.css */}
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translate3d(0, 20px, 0); }
          to { opacity: 1; transform: translate3d(0, 0, 0); }
        }
        .line-clamp-2 {
          overflow: hidden;
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 2;
        }
      `}</style>
      <div className="container mx-auto px-4 py-8">
        <ForumHeader />
        <ActionBar 
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          activeFilter={activeFilter}
          setActiveFilter={setActiveFilter}
          canCreate={canCreate}
        />

        {!loading && posts.length > 0 && <StatsOverview posts={posts} />}
        
        {loading ? (
          <SkeletonLoader />
        ) : displayedPosts.length > 0 ? (
          <div className="space-y-4">
            {displayedPosts.map((post, index) => (
              <PostItem key={post._id} post={post} index={index} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-xl shadow-lg border border-gray-200">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <FaSearch className="text-gray-400 text-3xl"/>
            </div>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              {searchTerm ? 'Tidak ada hasil pencarian' : 'Belum ada postingan'}
            </h3>
            <p className="text-gray-500 mb-6 max-w-md mx-auto">
              {searchTerm 
                ? `Coba gunakan kata kunci yang berbeda untuk "${searchTerm}"`
                : 'Jadilah yang pertama untuk memulai diskusi di forum ini.'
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
  );
};

export default ForumPage;