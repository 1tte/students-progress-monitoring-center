import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
// BARU: Impor ikon untuk show/hide password. 
// Anda bisa menggunakan library seperti 'react-icons' atau 'lucide-react'.
// Di sini saya akan gunakan SVG inline sederhana agar tidak perlu instalasi.
const EyeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500">
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path>
    <circle cx="12" cy="12" r="3"></circle>
  </svg>
);

const EyeOffIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500">
    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"></path>
    <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"></path>
    <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"></path>
    <line x1="2" x2="22" y1="2" y2="22"></line>
  </svg>
);


const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  // BARU: State untuk loading dan show/hide password
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true); // BARU: Set loading true saat submit

    try {
      const userData = await login(email, password);
      
      if (userData.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError('Email atau password salah. Silakan coba lagi.');
      console.error(err);
    } finally {
      setLoading(false); // BARU: Set loading false setelah selesai (baik sukses atau gagal)
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 font-sans">
      <div className="bg-white rounded-2xl shadow-xl p-8 sm:p-10 max-w-lg w-full border-t-8 border-blue-500">
        
        {/* BARU: Placeholder untuk Logo */}
        <div className="flex justify-center mb-6">
          {/* Ganti dengan <img src="/logo.png" alt="Logo Aplikasi" className="w-32" /> */}
          <div className="w-24 h-24 rounded-full flex items-center justify-center">
            <img src="https://gredupedia.com/logo.png" alt="Logo Aplikasi" className="w-32" />
          </div>
        </div>

        <h2 className="text-3xl font-bold text-gray-900 mb-6 text-center">
          Masuk ke Akun Anda
        </h2>

        {/* BARU: Tampilan Error yang lebih jelas */}
        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="text-left">
            {/* BARU: Menambahkan htmlFor dan id */}
            <label htmlFor="email" className="block text-gray-700 font-medium mb-2">Email</label>
            <input 
              type="email" 
              id="email" // BARU
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            />
          </div>

          <div className="text-left">
            <div className="flex justify-between items-center mb-2">
              {/* BARU: Menambahkan htmlFor dan id */}
              <label htmlFor="password" className="block text-gray-700 font-medium">Password</label>
              {/* BARU: Link Lupa Password */}
              <Link to="/lupa-password" className="text-sm text-blue-600 hover:underline font-medium">
                Lupa Password?
              </Link>
            </div>
            
            {/* BARU: Wrapper relatif untuk ikon password */}
            <div className="relative">
              <input 
                type={showPassword ? 'text' : 'password'} // BARU: Tipe dinamis
                id="password" // BARU
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required 
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              />
              {/* BARU: Tombol Show/Hide Password */}
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center px-3"
                aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
              >
                {showPassword ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading} // BARU: Nonaktifkan tombol saat loading
            className="w-full px-6 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-md hover:bg-blue-700 transition-colors transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed" // BARU: Style untuk disabled
          >
            {/* BARU: Teks dinamis saat loading */}
            {loading ? 'Memproses...' : 'Login'}
          </button>
        </form>
        
        <p className="mt-8 text-center text-gray-600">
          Belum punya akun?{' '}
          <Link to="/register" className="text-blue-600 hover:underline font-medium">Daftar sekarang</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;