import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const HomePage = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) {
      navigate('/dashboard');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-8 font-sans antialiased">
      <div className="bg-white rounded-lg shadow-sm p-12 max-w-4xl w-full text-center border border-gray-200">
        <h1 className="text-4xl font-bold text-gray-900 mb-4 tracking-tight">
          Selamat Datang di E-Learning App
        </h1>
        <p className="text-lg text-gray-600 mb-10">
          Pelajari berbagai kursus menarik dari para ahli di bidangnya.
        </p>
        
        <div className="flex justify-center space-x-4">
          <Link
            to="/login"
            className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 transition-colors duration-200"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="px-6 py-3 bg-gray-100 text-gray-800 font-medium rounded-lg border border-gray-300 shadow-sm hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 transition-colors duration-200"
          >
            Daftar
          </Link>
        </div>
        
        <div className="mt-12 pt-8 border-t border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Daftar Kursus Terbaru
          </h2>
          <p className="text-gray-500">
            (Konten kursus akan ditampilkan di sini)
          </p>
        </div>
      </div>
    </div>
  );
};

export default HomePage;