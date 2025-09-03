import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../api/api';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('siswa');
  const [studentId, setStudentId] = useState('');
  const [students, setStudents] = useState([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await api.get('/users/students');
        setStudents(response.data);
      } catch (err) {
        console.error('Gagal mengambil daftar siswa:', err);
      }
    };

    if (role === 'orangtua') {
      fetchStudents();
    } else {
      setStudents([]);
      setStudentId('');
    }
  }, [role]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        name,
        email,
        password,
        role,
        studentId: role === 'orangtua' ? studentId : undefined
      };
      await api.post('/auth/register', payload);
      alert('Registrasi berhasil! Silakan login.');
      navigate('/login');
    } catch (err) {
      setError('Registrasi gagal. Email mungkin sudah terdaftar.');
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 font-sans">
      <div className="bg-white rounded-2xl shadow-xl p-10 max-w-lg w-full text-center border-t-8 border-blue-500">
        <h2 className="text-3xl font-bold text-gray-900 mb-6">
          Daftar Akun Baru
        </h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="text-left">
            <label className="block text-gray-700 font-medium mb-2">Nama</label>
            <input 
              type="text" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              required 
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            />
          </div>
          <div className="text-left">
            <label className="block text-gray-700 font-medium mb-2">Email</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            />
          </div>
          <div className="text-left">
            <label className="block text-gray-700 font-medium mb-2">Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            />
          </div>
          <div className="text-left">
            <label className="block text-gray-700 font-medium mb-2">Daftar sebagai</label>
            <select 
              value={role} 
              onChange={(e) => setRole(e.target.value)} 
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            >
              <option value="siswa">Siswa</option>
              <option value="guru">Guru</option>
              <option value="orangtua">Orang Tua</option>
            </select>
          </div>

          {role === 'orangtua' && (
            <div className="text-left">
              <label className="block text-gray-700 font-medium mb-2">Pilih Anak</label>
              <select 
                value={studentId} 
                onChange={(e) => setStudentId(e.target.value)} 
                required 
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              >
                <option value="">-- Pilih Anak --</option>
                {students.map((student) => (
                  <option key={student._id} value={student._id}>{student.name} ({student.email})</option>
                ))}
              </select>
            </div>
          )}

          <button 
            type="submit" 
            className="w-full px-6 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-md hover:bg-blue-700 transition-colors transform hover:scale-105"
          >
            Daftar
          </button>
        </form>
        {error && <p className="mt-4 text-red-500 text-sm">{error}</p>}
        <p className="mt-6 text-gray-600">
          Sudah punya akun?{' '}
          <Link to="/login" className="text-blue-600 hover:underline font-medium">Masuk di sini</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;