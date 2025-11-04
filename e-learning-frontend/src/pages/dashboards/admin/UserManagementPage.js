import React, { useState, useEffect, useMemo } from 'react';
// Pastikan baris ini aktif dan path-nya benar
import api from '../../../api/api'; 

// Komponen Ikon sederhana untuk UI
const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" /></svg>;
const DeleteIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;

const UserManagementPage = () => {
  // State untuk data dan UI
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'siswa' });
  const [editingUser, setEditingUser] = useState(null);
  
  // State untuk modal dan filter
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');

  // Mengambil data saat komponen pertama kali dimuat
  useEffect(() => {
    fetchUsers();
  }, []);

  // Logika filter yang dioptimalkan dengan useMemo
  const filteredUsers = useMemo(() => {
    return allUsers
      .filter(user => {
        const term = searchTerm.toLowerCase();
        return user.name.toLowerCase().includes(term) || user.email.toLowerCase().includes(term);
      })
      .filter(user => {
        return filterRole === 'all' || user.role === filterRole;
      });
  }, [searchTerm, filterRole, allUsers]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      // Panggilan ini sekarang akan menuju ke backend asli Anda
      const response = await api.get('/users'); 
      setAllUsers(response.data);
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
  
  const resetForm = () => {
    setFormData({ name: '', email: '', password: '', role: 'siswa' });
    setEditingUser(null);
  }

  const handleCreateOrUpdate = async (e) => {
    e.preventDefault();
    try {
      if (editingUser) {
        await api.put(`/users/${editingUser._id}`, formData);
      } else {
        await api.post('/users', formData);
      }
      resetForm();
      await fetchUsers();
    } catch (err) {
      alert("Gagal menyimpan pengguna.");
      console.error("Failed to save user:", err);
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormData({ name: user.name, email: user.email, role: user.role, password: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteClick = (user) => {
    setUserToDelete(user);
    setShowDeleteModal(true);
  };
  
  const confirmDelete = async () => {
    if (!userToDelete) return;
    try {
      await api.delete(`/users/${userToDelete._id}`);
      await fetchUsers();
    } catch (err) {
      alert("Gagal menghapus pengguna.");
      console.error("Failed to delete user:", err);
    } finally {
      setShowDeleteModal(false);
      setUserToDelete(null);
    }
  };
  
  const getRoleBadgeClass = (role) => {
    switch (role) {
      case 'admin': return 'bg-red-100 text-red-800';
      case 'guru': return 'bg-blue-100 text-blue-800';
      case 'orangtua': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-green-100 text-green-800'; // siswa
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen text-gray-600">Memuat data pengguna...</div>;
  }

  return (
    <div className="p-4 md:p-8 font-sans bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">Manajemen Pengguna</h3>

        {/* --- FORMULIR CREATE/UPDATE --- */}
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 mb-8">
          <h4 className="text-xl font-semibold text-gray-800 mb-4">
            {editingUser ? `Edit: ${editingUser.name}` : 'Tambah Pengguna Baru'}
          </h4>
          <form onSubmit={handleCreateOrUpdate} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
            <div className="flex flex-col">
              <label htmlFor="name" className="mb-1 text-sm font-medium text-gray-700">Nama</label>
              <input id="name" type="text" name="name" value={formData.name} onChange={handleChange} placeholder="John Doe" required className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"/>
            </div>
            <div className="flex flex-col">
              <label htmlFor="email" className="mb-1 text-sm font-medium text-gray-700">Email</label>
              <input id="email" type="email" name="email" value={formData.email} onChange={handleChange} placeholder="john@example.com" required className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"/>
            </div>
            <div className="flex flex-col">
              <label htmlFor="password" className="mb-1 text-sm font-medium text-gray-700">Password</label>
              <input id="password" type="password" name="password" value={formData.password} onChange={handleChange} placeholder={editingUser ? "Kosongkan jika tidak diubah" : "••••••••"} required={!editingUser} className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"/>
            </div>
            <div className="flex flex-col">
               <label htmlFor="role" className="mb-1 text-sm font-medium text-gray-700">Peran</label>
               <select id="role" name="role" value={formData.role} onChange={handleChange} className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white">
                <option value="siswa">Siswa</option>
                <option value="guru">Guru</option>
                <option value="orangtua">Orangtua</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="flex items-end gap-4 md:col-span-2 lg:col-span-1">
              <button type="submit" className="w-full px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg shadow-md hover:bg-blue-700 transition-colors duration-200 flex-1">
                {editingUser ? 'Simpan Perubahan' : 'Tambah'}
              </button>
              {editingUser && (
                <button type="button" onClick={resetForm} className="w-full px-6 py-2.5 bg-gray-200 text-gray-800 font-medium rounded-lg border border-gray-300 hover:bg-gray-300 transition-colors duration-200 flex-1">
                  Batal
                </button>
              )}
            </div>
          </form>
        </div>

        {/* --- DAFTAR PENGGUNA --- */}
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-4">
            <h4 className="text-xl font-semibold text-gray-800">Daftar Pengguna ({filteredUsers.length})</h4>
          </div>
          {error && <div className="mb-4 p-4 text-red-700 bg-red-100 rounded-lg">{error}</div>}

          {/* Filter UI */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="md:col-span-2">
              <input type="text" placeholder="Cari berdasarkan nama atau email..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"/>
            </div>
            <div>
              <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white">
                <option value="all">Semua Peran</option>
                <option value="siswa">Siswa</option>
                <option value="guru">Guru</option>
                <option value="orangtua">Orangtua</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
          
          {/* Tampilan Tabel untuk Desktop */}
          <div className="hidden md:block overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Peran</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredUsers.map(user => (
                  <tr key={user._id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getRoleBadgeClass(user.role)}`}>{user.role}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                      <button onClick={() => handleEdit(user)} className="text-indigo-600 hover:text-indigo-900 mr-4">Edit</button>
                      <button onClick={() => handleDeleteClick(user)} className="text-red-600 hover:text-red-900">Hapus</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Tampilan Kartu untuk Mobile */}
          <div className="md:hidden space-y-4">
            {filteredUsers.map(user => (
              <div key={user._id} className="bg-white p-4 rounded-lg shadow border border-gray-200">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-bold text-lg text-gray-900">{user.name}</p>
                    <p className="text-sm text-gray-500 break-all">{user.email}</p>
                  </div>
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full shrink-0 ml-2 ${getRoleBadgeClass(user.role)}`}>{user.role}</span>
                </div>
                <div className="mt-4 pt-4 border-t border-gray-200 flex justify-end space-x-3">
                    <button onClick={() => handleEdit(user)} className="flex items-center px-3 py-1.5 text-sm font-medium text-indigo-700 bg-indigo-100 rounded-lg hover:bg-indigo-200">
                        <EditIcon /> Edit
                    </button>
                    <button onClick={() => handleDeleteClick(user)} className="flex items-center px-3 py-1.5 text-sm font-medium text-red-700 bg-red-100 rounded-lg hover:bg-red-200">
                        <DeleteIcon /> Hapus
                    </button>
                </div>
              </div>
            ))}
          </div>
            
          {/* Pesan jika tidak ada hasil */}
          {filteredUsers.length === 0 && !loading && (
            <div className="text-center py-10 px-4">
              <p className="text-gray-600 font-semibold">Tidak Ada Pengguna Ditemukan</p>
              <p className="text-sm text-gray-500 mt-1">Coba ubah kata kunci pencarian atau filter peran Anda.</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Modal Konfirmasi Hapus */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 transition-opacity">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-sm m-4 transform transition-all">
            <h3 className="text-lg font-bold text-gray-900">Konfirmasi Hapus</h3>
            <p className="mt-2 text-sm text-gray-600">
              Apakah Anda yakin ingin menghapus pengguna <span className="font-semibold">{userToDelete?.name}</span>? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="mt-6 flex justify-end space-x-3">
              <button onClick={() => setShowDeleteModal(false)} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">
                Batal
              </button>
              <button onClick={confirmDelete} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagementPage;