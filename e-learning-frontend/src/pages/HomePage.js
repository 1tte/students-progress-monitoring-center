import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
// import { useAuth } from '../contexts/AuthContext'; // Baris ini dinonaktifkan sementara untuk perbaikan

// --- Mock Auth Context (Untuk Perbaikan Error) ---
// CATATAN: Ganti ini dengan import asli Anda setelah path '../contexts/AuthContext' benar.
// Fungsi tiruan ini dibuat agar komponen bisa dirender tanpa error.
const useAuth = () => {
  // Ubah nilai di bawah ini untuk menguji keadaan yang berbeda:
  // user: null -> Pengguna belum login
  // user: { name: 'User' } -> Pengguna sudah login
  // loading: true -> Mensimulasikan keadaan loading
  return {
    user: null, 
    loading: false, 
  };
};


// --- Komponen Ikon (dapat dipindahkan ke file terpisah jika perlu) ---
const BookOpenIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-10 w-10 text-white"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>
);

const CodeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-10 w-10 text-white"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>
);

const BarChartIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-10 w-10 text-white"><line x1="12" y1="20" x2="12" y2="10"></line><line x1="18" y1="20" x2="18" y2="4"></line><line x1="6" y1="20" x2="6" y2="16"></line></svg>
);

// --- Komponen Loading Spinner ---
const LoadingSpinner = () => (
  <div className="flex items-center justify-center min-h-screen bg-gray-50">
    <div className="w-16 h-16 border-4 border-blue-500 border-dashed rounded-full animate-spin"></div>
  </div>
);

// --- Data Kursus Tiruan (Mock Data) ---
const mockCourses = [
  {
    title: 'Dasar-Dasar React.js',
    description: 'Pelajari fundamental React untuk membangun aplikasi web modern yang interaktif.',
    category: 'Pemrograman',
    icon: <CodeIcon />,
    bgColor: 'bg-blue-500'
  },
  {
    title: 'Digital Marketing 101',
    description: 'Kuasai strategi pemasaran digital dari SEO hingga media sosial untuk bisnis Anda.',
    category: 'Bisnis',
    icon: <BarChartIcon />,
    bgColor: 'bg-emerald-500'
  },
  {
    title: 'Creative Writing untuk Pemula',
    description: 'Buka potensi menulismu dengan teknik-teknik penulisan kreatif yang terbukti.',
    category: 'Kreatif',
    icon: <BookOpenIcon />,
    bgColor: 'bg-purple-500'
  },
];


const HomePage = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) {
      navigate('/dashboard');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-gray-100 font-sans antialiased">
      <main className="container mx-auto px-6 py-16 md:py-24">
        
        {/* --- Hero Section --- */}
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-center lg:text-left">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-gray-900 mb-6 leading-tight">
              Tingkatkan Kualitas <span className="text-blue-600">Pembelajaran</span> Anda Bersama Kami
            </h1>
            <p className="text-lg text-gray-600 mb-10 max-w-lg mx-auto lg:mx-0">
              Jelajahi ratusan kursus online dari para ahli terbaik di industrinya. Mulai perjalanan belajar Anda hari ini untuk masa depan yang lebih cerah.
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4">
              <Link
                to="/register"
                className="inline-flex items-center justify-center px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-300 transform hover:scale-105"
              >
                Daftar Sekarang
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center px-8 py-3 bg-white text-blue-600 font-semibold rounded-lg border border-gray-300 shadow-sm hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-300"
              >
                Login
              </Link>
            </div>
          </div>
          
          <div className="hidden lg:block">
            <img 
              src="https://placehold.co/600x400/3B82F6/FFFFFF?text=E-Learning+Ilustrasi" 
              alt="Ilustrasi orang sedang belajar online" 
              className="rounded-2xl shadow-2xl"
            />
          </div>
        </div>
        
        {/* --- Featured Courses Section --- */}
        <div className="mt-24 md:mt-32">
          <div className="text-center max-w-3xl mx-auto">
             <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
               Jelajahi fitur terbaik Kami
             </h2>
             <p className="text-gray-600 text-lg">
                Kami telah menyiapkan berbagai pilihan fitur terbaik untuk membantu Anda memulai.
             </p>
          </div>
          
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {mockCourses.map((course, index) => (
              <div key={index} className="bg-white rounded-xl shadow-lg overflow-hidden transform hover:-translate-y-2 transition-transform duration-300 border border-gray-200">
                <div className={`p-6 ${course.bgColor} flex items-center justify-center`}>
                    {course.icon}
                </div>
                <div className="p-6">
                  <span className="text-sm font-semibold text-blue-600 bg-blue-100 px-3 py-1 rounded-full">{course.category}</span>
                  <h3 className="text-xl font-bold text-gray-900 mt-4 mb-2">{course.title}</h3>
                  <p className="text-gray-600">{course.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </main>

      <footer className="text-center py-8 mt-16 border-t border-gray-200">
        <p className="text-gray-500">&copy; {new Date().getFullYear()} E-Learning App. All Rights Reserved.</p>
      </footer>
    </div>
  );
};

export default HomePage;

