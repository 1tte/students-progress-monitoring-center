import React, { useState, useEffect } from 'react';
import api from '../../../api/api';

const UserManagementPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'siswa' });
  const [editingUser, setEditingUser] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/users');
      setUsers(response.data);
    } catch (err) {
      setError("Gagal mengambil daftar pengguna.");
      console.error("Failed to fetch users:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCreateOrUpdate = async (e) => {
    e.preventDefault();
    try {
      if (editingUser) {
        await api.put(`/users/${editingUser._id}`, formData);
        setEditingUser(null);
      } else {
        await api.post('/users', formData);
      }
      setFormData({ name: '', email: '', password: '', role: 'siswa' });
      fetchUsers();
    } catch (err) {
      alert("Gagal menyimpan pengguna.");
      console.error("Failed to save user:", err);
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormData({ name: user.name, email: user.email, role: user.role, password: '' });
  };

  const handleDelete = async (userId) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus pengguna ini?")) {
      try {
        await api.delete(`/users/${userId}`);
        fetchUsers();
      } catch (err) {
        alert("Gagal menghapus pengguna.");
        console.error("Failed to delete user:", err);
      }
    }
  };

  if (loading) {
    return <div>Memuat data pengguna...</div>;
  }

  if (error) {
    return <div className="p-4 text-red-700 bg-red-100 rounded-lg">{error}</div>;
  }
  
  return (
    <div className="p-8 font-sans bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <h3 className="text-3xl font-bold text-gray-900 mb-6">Manajemen Pengguna</h3>

        {/* Form untuk CREATE/UPDATE */}
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200 mb-6">
          <h4 className="text-xl font-semibold text-gray-800 mb-4">
            {editingUser ? 'Edit Pengguna' : 'Tambah Pengguna Baru'}
          </h4>
          <form onSubmit={handleCreateOrUpdate} className="flex flex-col md:flex-row flex-wrap gap-4">
            <input 
              type="text" 
              name="name" 
              value={formData.name} 
              onChange={handleChange} 
              placeholder="Nama" 
              required 
              className="w-full md:flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            <input 
              type="email" 
              name="email" 
              value={formData.email} 
              onChange={handleChange} 
              placeholder="Email" 
              required 
              className="w-full md:flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            <input 
              type="password" 
              name="password" 
              value={formData.password} 
              onChange={handleChange} 
              placeholder="Password" 
              required={!editingUser} 
              className="w-full md:flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            <select 
              name="role" 
              value={formData.role} 
              onChange={handleChange} 
              className="w-full md:w-auto px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="siswa">Siswa</option>
              <option value="guru">Guru</option>
              <option value="orangtua">Orangtua</option>
              <option value="admin">Admin</option>
            </select>
            <div className="flex gap-4 w-full md:w-auto">
              <button 
                type="submit" 
                className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg shadow-md hover:bg-blue-700 transition-colors duration-200"
              >
                {editingUser ? 'Simpan Perubahan' : 'Tambah Pengguna'}
              </button>
              {editingUser && (
                <button 
                  type="button" 
                  onClick={() => setEditingUser(null)} 
                  className="px-6 py-3 bg-gray-100 text-gray-800 font-medium rounded-lg border border-gray-300 shadow-sm hover:bg-gray-200 transition-colors duration-200"
                >
                  Batal
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Daftar Pengguna */}
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <h4 className="text-xl font-semibold text-gray-800 mb-4">Daftar Pengguna</h4>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Peran</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map(user => (
                  <tr key={user._id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.role}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button onClick={() => handleEdit(user)} className="text-indigo-600 hover:text-indigo-900 mr-4">Edit</button>
                      <button onClick={() => handleDelete(user._id)} className="text-red-600 hover:text-red-900">Hapus</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserManagementPage;