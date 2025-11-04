import React, { useEffect, useState, useCallback } from 'react';

// const API_BASE_URL = 'http://192.168.1.18:5000/api';
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

// --- (BARU) Helper Function untuk API Fetch dengan Manajemen Token ---
/**
 * Fungsi helper terpusat untuk semua panggilan API.
 * - Mengambil token dari localStorage.
 * - Menambahkan 'Authorization: Bearer <token>' header.
 * - Menangani parsing JSON dan error (termasuk 401).
 */
const apiFetch = async (url, options = {}) => {
  // 1. Dapatkan token dari localStorage (asumsi disimpan dengan nama 'token')
  const token = localStorage.getItem('token');

  // 2. Siapkan headers default
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  // 3. Tambahkan header Authorization jika token ada
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // 4. Gabungkan options
  const fetchOptions = {
    ...options,
    headers,
  };
  
  // Hapus 'credentials' jika ada, karena kita ganti dengan header
  delete fetchOptions.credentials;

  // 5. Lakukan fetch
  const response = await fetch(url, fetchOptions);

  // 6. Handle response
  let data;
  try {
    // Coba parse JSON. Mungkin kosong untuk bbrp response (misal DELETE 204)
    const text = await response.text();
    data = text ? JSON.parse(text) : {};
  } catch (e) {
    // Jika response bukan JSON valid
    throw new Error('Gagal mem-parsing respons dari server.');
  }

  if (!response.ok) {
    // Jika 401 (Unauthorized), token mungkin habis/tidak valid
    if (response.status === 401) {
      console.error('Otentikasi Gagal (401). Token tidak valid atau kedaluwarsa.');
      // Di aplikasi nyata, Anda bisa redirect ke halaman login di sini
      // contoh: window.location.href = '/login';
      setAlertMessage({ type: 'error', text: 'Sesi Anda telah habis. Silakan login kembali.' });
    }
    // Lemparkan error agar ditangkap oleh block .catch()
    throw new Error(data.message || `Error: ${response.status}`);
  }

  return data; // Kembalikan data jika sukses
};


// --- Komponen Ikon (Tetap sama) ---
const CheckCircleIcon = () => (
  <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 512 512" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M504 256c0 137-111 248-248 248S8 393 8 256 119 8 256 8s248 111 248 248zM227.3 365.7l-88.5-88.5c-4.7-4.7-4.7-12.3 0-17l8.5-8.5c4.7-4.7 12.3-4.7 17 0l67.5 67.5 137.5-137.5c4.7-4.7 12.3-4.7 17 0l8.5 8.5c4.7 4.7 4.7 12.3 0 17l-156.5 156.5c-4.7 4.7-12.3 4.7-17 0z"></path></svg>
);
const ExclamationTriangleIcon = () => (
  <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 576 512" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M569.517 440.013C587.975 472.247 564.818 512 527.973 512H48.027C11.181 512-11.974 472.244 6.487 440.013L246.487 56.013C264.935 23.784 311.064 23.789 329.513 56.013L569.517 440.013zM288 354a24 24 0 1 0 0 48 24 24 0 1 0 0-48zm-16-103.496V120h32v130.504L288 332l-16-81.496z"></path></svg>
);
const ListAltIcon = () => (
  <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 512 512" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M448 32H64C28.7 32 0 60.7 0 96v320c0 35.3 28.7 64 64 64h384c35.3 0 64-28.7 64-64V96c0-35.3-28.7-64-64-64zM160 384H96v-32h64v32zm0-96H96v-32h64v32zm0-96H96v-32h64v32zm256 192H224v-32h192v32zm0-96H224v-32h192v32zm0-96H224v-32h192v32z"></path></svg>
);
const EditPencilIcon = () => (
  <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 512 512" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M497.9 142.1l-46.1 46.1c-4.7 4.7-12.3 4.7-17 0l-111-111c-4.7-4.7-4.7-12.3 0-17l46.1-46.1c18.7-18.7 49.1-18.7 67.9 0l60.1 60.1c18.8 18.7 18.8 49.1 0 67.9zM284.2 99.8L21.6 362.4.4 483.9c-2.9 16.4 11.4 30.6 27.8 27.8l121.5-21.3 262.6-262.6c4.7-4.7 4.7-12.3 0-17l-111-111c-4.8-4.7-12.4-4.7-17.1 0zM124.1 339.9c-5.5-5.5-5.5-14.3 0-19.8l154-154c5.5-5.5 14.3-5.5 19.8 0s5.5 14.3 0 19.8l-154 154c-5.5 5.5-14.3 5.5-19.8 0zM88 424h48v36.3l-64.5 11.3-31.1-31.1L51.7 384H88v40z"></path></svg>
);
const TrashAltIcon = () => (
  <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 448 512" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M32 464a48 48 0 0 0 48 48h288a48 48 0 0 0 48-48V128H32zm272-256a16 16 0 0 1 32 0v224a16 16 0 0 1-32 0zm-96 0a16 16 0 0 1 32 0v224a16 16 0 0 1-32 0zm-96 0a16 16 0 0 1 32 0v224a16 16 0 0 1-32 0zM432 32H312l-9.4-18.7A24 24 0 0 0 281.1 0H166.8a24 24 0 0 0-21.9 13.3L136 32H16A16 16 0 0 0 0 48v32a16 16 0 0 0 16 16h416a16 16 0 0 0 16-16V48a16 16 0 0 0-16-16z"></path></svg>
);
const PlusIcon = () => (
  <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 448 512" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M416 208H272V64c0-17.7-14.3-32-32-32h-32c-17.7 0-32 14.3-32 32v144H32c-17.7 0-32 14.3-32 32v32c0 17.7 14.3 32 32 32h144v144c0 17.7 14.3 32 32 32h32c17.7 0 32-14.3 32-32V304h144c17.7 0 32-14.3 32-32v-32c0-17.7-14.3-32-32-32z"></path></svg>
);
const QrCodeIcon = () => (
  <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 448 512" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M0 224h192v192H0v-192zM64 352h64v-64H64v64zm192-128h192v192H256v-192zm64 128h64v-64h-64v64zM0 64h192v192H0V64zm64 128h64V128H64v64zm320-64h-64v64h64V128zm-64 0V64h64v64h-64zm-64 0h-64v64h64V128zM256 0h-64v64h64V0zm128 0h-64v64h64V0zm-64 0V0h64v64h-64zM0 0h64v64H0V0zM64 0v64h64V0H64zm64 0H64v64h64V0zm64 0h-64v64h64V0z"></path></svg>
);
// ------------------------------------

// ... (Helper, Konstanta tetap sama)
const getLocalDateString = (date) => {
  const d = new Date(date);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().split('T')[0];
};

const STATUS_OPTIONS = ['Hadir', 'Izin', 'Sakit', 'Alpa'];
const EXPIRY_OPTIONS = [
  { value: 5, label: '5 Menit' },
  { value: 10, label: '10 Menit' },
  { value: 30, label: '30 Menit' },
  { value: 60, label: '1 Jam' },
];

// Buat state global di luar komponen agar bisa diakses oleh apiFetch
let setAlertMessage = () => {};

const AdminAttendancePage = () => {
  // --- State untuk UI ---
  const [activeView, setActiveView] = useState('log');
  const [alert, setAlert] = useState({ type: '', text: '' });
  // Hubungkan state setter global
  setAlertMessage = setAlert; 
  
  // ... (State lain tetap sama)
  const [students, setStudents] = useState([]);
  const [attendanceLog, setAttendanceLog] = useState([]);
  const [courses, setCourses] = useState([]);
  const [filters, setFilters] = useState({
    studentId: '', dateString: '', month: '', status: ''
  });
  const [formData, setFormData] = useState({
    studentId: '', status: 'Hadir', date: getLocalDateString(new Date())
  });
  const [codeGenForm, setCodeGenForm] = useState({
    courseId: '', expiresMinutes: 10
  });
  const [generatedCode, setGeneratedCode] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [logLoading, setLogLoading] = useState(false);
  const [coursesLoading, setCoursesLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isGeneratingCode, setIsGeneratingCode] = useState(false);

  // +++ STATE BARU UNTUK MANAJEMEN KODE +++
  const [codeLog, setCodeLog] = useState([]);
  const [codeLogLoading, setCodeLogLoading] = useState(false);
  const [isUsageModalOpen, setIsUsageModalOpen] = useState(false);
  const [usageLog, setUsageLog] = useState([]);
  const [usageLoading, setUsageLoading] = useState(false);
  const [selectedCode, setSelectedCode] = useState(null);

  const clearAlert = () => setAlert({ type: '', text: '' });

  // --- Fungsi Fetch Data (Diubah menggunakan apiFetch) ---

  useEffect(() => {
    const fetchStudents = async () => {
      setStudentsLoading(true);
      try {
        const data = await apiFetch(`${API_BASE_URL}/users/students`);
        setStudents(data);
      } catch (error) {
        console.error('Failed to fetch students:', error);
        setAlert({ type: 'error', text: error.message });
      } finally {
        setStudentsLoading(false);
      }
    };
    fetchStudents();
  }, []);

  useEffect(() => {
    const fetchCourses = async () => {
      setCoursesLoading(true);
      try {
        // Asumsi endpoint /api/courses mengembalikan semua mata pelajaran
        const response = await fetch(`${API_BASE_URL}/courses`, {
          credentials: 'include' // <-- TAMBAHKAN INI (INI YANG MENYEBABKAN ERROR)
        }); 
        if (!response.ok) {
          // --- TAMBAHKAN Logika Error Handling ---
          const errorData = await response.json();
          throw new Error(errorData.message || 'Gagal mengambil daftar mata pelajaran');
        }
        
        // --- PINDAHKAN Logika Sukses ke Sini ---
        const data = await response.json();
        setCourses(data.courses || data); 

      } catch (error) {
        console.error('Failed to fetch courses:', error);
        setAlertMessage({ type: 'error', text: error.message });
      } finally {
        setCoursesLoading(false);
      }
    };
    fetchCourses();
  }, []);

  const fetchAttendanceLog = useCallback(async () => {
    setLogLoading(true);
    clearAlert();
    try {
      const params = new URLSearchParams();
      if (filters.studentId) params.append('studentId', filters.studentId);
      if (filters.dateString) params.append('dateString', filters.dateString);
      if (filters.month) params.append('month', filters.month);
      if (filters.status) params.append('status', filters.status);
      
      const data = await apiFetch(`${API_BASE_URL}/attendance?${params.toString()}`);
      setAttendanceLog(data);
    } catch (error) {
      console.error('Failed to fetch attendance log:', error);
      setAlert({ type: 'error', text: error.message });
    } finally {
      setLogLoading(false);
    }
  }, [filters]);

  // +++ FUNGSI BARU: Fetch Log Kode Absensi +++
  const fetchCodeLog = useCallback(async () => {
    setCodeLogLoading(true);
    try {
      const data = await apiFetch(`${API_BASE_URL}/attendance/codes`);
      setCodeLog(data);
    } catch (error) {
      console.error('Failed to fetch code log:', error);
      setAlert({ type: 'error', text: error.message });
    } finally {
      setCodeLogLoading(false);
    }
  }, []);

  // Efek untuk memuat log saat tab aktif
  useEffect(() => {
    if (activeView === 'log') {
      fetchAttendanceLog();
    }
    // +++ TAMBAHKAN: Muat log kode saat tab 'generate' aktif +++
    if (activeView === 'generate') {
      fetchCodeLog();
    }
  }, [activeView, fetchAttendanceLog, fetchCodeLog]);


  // --- Handler untuk Aksi (Diubah menggunakan apiFetch) ---

  const handleMarkAttendance = async (e) => {
    e.preventDefault();
    if (!formData.studentId || !formData.status || !formData.date) {
      setAlert({ type: 'error', text: 'Semua field harus diisi.' });
      return;
    }
    setIsSubmitting(true);
    clearAlert();

    try {
      const data = await apiFetch(`${API_BASE_URL}/attendance`, {
        method: 'POST',
        body: JSON.stringify({
          studentId: formData.studentId,
          status: formData.status,
          date: formData.date
        }),
      });

      setAlert({ type: 'success', text: data.message });
      setFormData(prev => ({ ...prev, studentId: '', status: 'Hadir' }));
      if(activeView === 'log') fetchAttendanceLog();

    } catch (error) {
      console.error('Error submitting attendance:', error);
      setAlert({ type: 'error', text: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGenerateCode = async (e) => {
    e.preventDefault();
    if (!codeGenForm.courseId) {
      setAlert({ type: 'error', text: 'Silakan pilih mata pelajaran.' });
      return;
    }
    setIsGeneratingCode(true);
    setGeneratedCode(null);
    clearAlert();

    try {
      const data = await apiFetch(`${API_BASE_URL}/attendance/generate-code`, {
        method: 'POST',
        body: JSON.stringify({
          courseId: codeGenForm.courseId,
          expiresMinutes: parseInt(codeGenForm.expiresMinutes, 10)
        }),
      });

      setGeneratedCode(data.code);
      setAlert({ type: 'success', text: `Kode ${data.code} berhasil dibuat!` });
      fetchCodeLog(); // Refresh log kode setelah membuat baru

    } catch (error) {
      console.error('Error generating code:', error);
      setAlert({ type: 'error', text: error.message });
    } finally {
      setIsGeneratingCode(false);
    }
  };

  // +++ FUNGSI BARU: Hentikan/Kedaluwarsakan Kode +++
  const handleExpireCode = async (codeId) => {
    if (window.confirm('Apakah Anda yakin ingin menghentikan kode ini? Kode akan langsung kedaluwarsa.')) {
      clearAlert();
      try {
        const data = await apiFetch(`${API_BASE_URL}/attendance/codes/${codeId}/expire`, {
          method: 'PUT',
        });
        setAlert({ type: 'success', text: data.message });
        fetchCodeLog(); // Refresh log
      } catch (error) {
        console.error('Error expiring code:', error);
        setAlert({ type: 'error', text: error.message });
      }
    }
  };

  // +++ FUNGSI BARU: Lihat Pengguna Kode +++
  const handleViewUsage = async (code) => {
    setSelectedCode(code);
    setIsUsageModalOpen(true);
    setUsageLoading(true);
    try {
      const data = await apiFetch(`${API_BASE_URL}/attendance/code-usage?code=${code}`);
      setUsageLog(data);
    } catch (error) {
      console.error('Error fetching code usage:', error);
      setAlert({ type: 'error', text: error.message });
    } finally {
      setUsageLoading(false);
    }
  };

  const closeUsageModal = () => {
    setIsUsageModalOpen(false);
    setUsageLog([]);
    setSelectedCode(null);
  };


  const handleDeleteRecord = async (recordId) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus catatan absensi ini?')) {
      clearAlert();
      try {
        const data = await apiFetch(`${API_BASE_URL}/attendance/${recordId}`, {
          method: 'DELETE',
        });
        
        setAlert({ type: 'success', text: data.message });
        fetchAttendanceLog();
        
      } catch (error) {
        console.error('Error deleting record:', error);
        setAlert({ type: 'error', text: error.message });
      }
    }
  };

  const openEditModal = (record) => {
    setEditingRecord(record);
    setNewStatus(record.status);
    setIsModalOpen(true);
  };

  const handleUpdateRecord = async (e) => {
    e.preventDefault();
    if (!newStatus || !editingRecord) return;
    setIsUpdating(true);
    clearAlert();

    try {
      const data = await apiFetch(`${API_BASE_URL}/attendance/${editingRecord._id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus })
      });
      
      setAlert({ type: 'success', text: data.message });
      setIsModalOpen(false);
      setEditingRecord(null);
      fetchAttendanceLog();

    } catch (error) {
      console.error('Error updating record:', error);
      setAlert({ type: 'error', text: error.message });
    } finally {
      setIsUpdating(false);
    }
  };
  
  // --- Handler Form & Filter (Tetap sama) ---
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    let newFilters = { ...filters, [name]: value };
    if (name === 'dateString' && value !== '') {
      newFilters.month = '';
    }
    if (name === 'month' && value !== '') {
      newFilters.dateString = '';
    }
    setFilters(newFilters);
  };
  const resetFilters = () => {
    setFilters({ studentId: '', dateString: '', month: '', status: '' });
  };
  const handleFormChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  const handleCodeGenFormChange = (e) => {
    setCodeGenForm({ ...codeGenForm, [e.target.name]: e.target.value });
  };

  // --- Fungsi Render (Tetap sama) ---
  const formatDisplayDate = (dateString, includeTime = false) => {
    try {
      const date = new Date(dateString);
      // Koreksi timezone hanya jika tidak menyertakan waktu
      if (!includeTime) {
        date.setMinutes(date.getMinutes() + date.getTimezoneOffset());
      }
      const options = {
        day: '2-digit', month: 'long', year: 'numeric',
        ...(includeTime && { hour: '2-digit', minute: '2-digit' })
      };
      return date.toLocaleDateString('id-ID', options);
    } catch (e) {
      return 'Tanggal Invalid';
    }
  };
  
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Hadir': return 'bg-green-100 text-green-800';
      case 'Izin': return 'bg-blue-100 text-blue-800';
      case 'Sakit': return 'bg-yellow-100 text-yellow-800';
      case 'Alpa': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // +++ FUNGSI RENDER BARU: Badge Status Kode +++
  const getCodeStatusBadge = (expiresAt) => {
    const isExpired = new Date() > new Date(expiresAt);
    return isExpired
      ? <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-700">Kedaluwarsa</span>
      : <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">Aktif</span>;
  };


  // --- Render Content (JSX, tetap sama) ---
  const renderContent = () => {
    switch (activeView) {
      case 'generate':
        return (
          <div className="bg-white p-6 rounded-xl shadow-md max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold mb-6">Generate Kode Absensi</h2>
            {/* ... Form Generate Kode ... */}
            <form onSubmit={handleGenerateCode} className="max-w-lg mx-auto mb-6">
              {/* ... (Form fields unchanged) ... */}
              <div className="flex flex-col gap-4">
                <div>
                  <label htmlFor="courseId" className="font-medium text-gray-700 block mb-1">Mata Pelajaran</label>
                  <select
                    id="courseId"
                    name="courseId"
                    value={codeGenForm.courseId}
                    onChange={handleCodeGenFormChange}
                    className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 transition"
                    disabled={isGeneratingCode || coursesLoading}
                  >
                    <option value="" disabled>{coursesLoading ? 'Memuat...' : 'Pilih Mata Pelajaran'}</option>
                    {courses.map(course => (
                      <option key={course._id} value={course._id}>
                        {course.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="expiresMinutes" className="font-medium text-gray-700 block mb-1">Batas Waktu Kode</label>
                  <select
                    id="expiresMinutes"
                    name="expiresMinutes"
                    value={codeGenForm.expiresMinutes}
                    onChange={handleCodeGenFormChange}
                    className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 transition"
                    disabled={isGeneratingCode}
                  >
                    {EXPIRY_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={isGeneratingCode || coursesLoading || !codeGenForm.courseId}
                  className={`w-full py-3 rounded-xl text-white font-semibold transition-colors duration-200 ${
                    isGeneratingCode || coursesLoading || !codeGenForm.courseId ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  {isGeneratingCode ? 'Membuat...' : 'Generate Kode'}
                </button>
              </div>
            </form>
            {generatedCode && (
              <div className="mt-6 p-4 bg-gray-100 rounded-xl text-center max-w-lg mx-auto">
                <p className="text-gray-600">Kode Aktif (berlaku {codeGenForm.expiresMinutes} menit):</p>
                <p className="text-4xl font-bold text-blue-600 tracking-widest my-2">{generatedCode}</p>
                <p className="text-sm text-gray-500">Bagikan kode ini ke siswa Anda sekarang.</p>
              </div>
            )}
            
            {/* +++ BAGIAN BARU: LOG KODE +++ */}
            <hr className="my-8 border-gray-200" />
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Log Kode Absensi</h2>
              <button
                onClick={fetchCodeLog}
                disabled={codeLogLoading}
                className="py-2 px-4 rounded-xl text-sm text-blue-600 bg-blue-100 hover:bg-blue-200 font-medium transition"
              >
                {codeLogLoading ? 'Memuat...' : 'Refresh Log'}
              </button>
            </div>

            {codeLogLoading && <p className="text-center text-gray-500 py-4">Memuat log kode...</p>}
            {!codeLogLoading && (
              <>
                {codeLog.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">Belum ada kode yang dibuat.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kode</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mata Pelajaran</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kedaluwarsa</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {codeLog.map((code) => {
                          const isExpired = new Date() > new Date(code.expiresAt);
                          return (
                            <tr key={code._id}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 tracking-wider">{code.code}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{code.course?.title || 'N/A'}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDisplayDate(code.expiresAt, true)}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm">{getCodeStatusBadge(code.expiresAt)}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                <button
                                  onClick={() => handleViewUsage(code.code)}
                                  className="text-blue-600 hover:text-blue-900 mr-3"
                                  title="Lihat Pengguna"
                                >
                                  Lihat Pengguna
                                </button>
                                {!isExpired && (
                                  <button
                                    onClick={() => handleExpireCode(code._id)}
                                    className="text-red-600 hover:text-red-900"
                                    title="Hentikan Kode"
                                  >
                                    Hentikan
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </div>
        );
      case 'input':
        return (
          // ... (JSX untuk 'input' tidak berubah) ...
          <div className="bg-white p-6 rounded-xl shadow-md max-w-lg mx-auto">
            <h2 className="text-2xl font-bold mb-6">Input Absensi Manual</h2>
            <p className="text-sm text-gray-600 mb-4">
              Gunakan form ini untuk mencatat absensi 'Izin', 'Sakit', 'Alpa', atau memperbaiki data 'Hadir' secara manual.
            </p>
            <form onSubmit={handleMarkAttendance}>
              <div className="flex flex-col gap-4">
                <div>
                  <label htmlFor="studentId" className="font-medium text-gray-700 block mb-1">Siswa</label>
                  <select
                    id="studentId"
                    name="studentId"
                    value={formData.studentId}
                    onChange={handleFormChange}
                    className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 transition"
                    disabled={isSubmitting || studentsLoading}
                  >
                    <option value="" disabled>{studentsLoading ? 'Memuat siswa...' : 'Pilih Siswa'}</option>
                    {students.map(student => (
                      <option key={student._id} value={student._id}>
                        {student.email} ({student.name})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="date" className="font-medium text-gray-700 block mb-1">Tanggal</label>
                  <input
                    type="date"
                    id="date"
                    name="date"
                    value={formData.date}
                    onChange={handleFormChange}
                    className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 transition"
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label htmlFor="status" className="font-medium text-gray-700 block mb-1">Status Kehadiran</label>
                  <select
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleFormChange}
                    className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 transition"
                    disabled={isSubmitting}
                  >
                    {STATUS_OPTIONS.map(status => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting || studentsLoading || !formData.studentId}
                  className={`w-full py-3 rounded-xl text-white font-semibold transition-colors duration-200 ${
                    isSubmitting || studentsLoading || !formData.studentId ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  {isSubmitting ? 'Menyimpan...' : 'Simpan Absensi'}
                </button>
              </div>
            </form>
          </div>
        );
      case 'log':
        return (
          // ... (JSX untuk 'log' tidak berubah) ...
          <div className="bg-white p-6 rounded-xl shadow-md">
            <h2 className="text-2xl font-bold mb-4">Log & Manajemen Absensi Mapel</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-4 p-4 border rounded-lg bg-gray-50">
              <div>
                <label htmlFor="f_studentId" className="text-sm font-medium text-gray-700">Siswa</label>
                <select
                  id="f_studentId"
                  name="studentId"
                  value={filters.studentId}
                  onChange={handleFilterChange}
                  className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 transition text-sm"
                  disabled={studentsLoading}
                >
                  <option value="">{studentsLoading ? 'Memuat...' : 'Semua Siswa'}</option>
                  {students.map(student => (
                    <option key={student._id} value={student._id}>{student.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="f_dateString" className="text-sm font-medium text-gray-700">Tanggal</label>
                <input
                  type="date"
                  id="f_dateString"
                  name="dateString"
                  value={filters.dateString}
                  onChange={handleFilterChange}
                  className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 transition text-sm"
                />
              </div>
              <div>
                <label htmlFor="f_month" className="text-sm font-medium text-gray-700">Bulan</label>
                <input
                  type="month"
                  id="f_month"
                  name="month"
                  value={filters.month}
                  onChange={handleFilterChange}
                  className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 transition text-sm"
                />
              </div>
              <div>
                <label htmlFor="f_status" className="text-sm font-medium text-gray-700">Status</label>
                <select
                  id="f_status"
                  name="status"
                  value={filters.status}
                  onChange={handleFilterChange}
                  className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 transition text-sm"
                >
                  <option value="">Semua Status</option>
                  {STATUS_OPTIONS.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-end">
                <button
                  onClick={resetFilters}
                  className="w-full py-2 px-4 rounded-md text-sm font-medium bg-gray-600 text-white hover:bg-gray-700 transition"
                >
                  Reset Filter
                </button>
              </div>
            </div>
            
            {logLoading && <p className="text-center text-gray-500 py-8">Memuat log absensi...</p>}
            {!logLoading && (
              <>
                {attendanceLog.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">Tidak ada data absensi yang sesuai dengan filter.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Siswa</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {attendanceLog.map((log) => (
                          <tr key={log._id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {log.student ? log.student.name : 'Siswa Dihapus'}
                              <div className="text-xs text-gray-500">{log.student ? log.student.email : '-'}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDisplayDate(log.dateString)}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                              <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadge(log.status)}`}>
                                {log.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <button
                                onClick={() => openEditModal(log)}
                                className="text-indigo-600 hover:text-indigo-900 mr-3"
                                title="Edit Status"
                              >
                                <EditPencilIcon />
                              </button>
                              <button
                                onClick={() => handleDeleteRecord(log._id)}
                                className="text-red-600 hover:text-red-900"
                                title="Hapus Data"
                              >
                                <TrashAltIcon />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  // Komponen Tombol Tab
  const TabButton = ({ view, label, icon: Icon }) => (
    <button
      onClick={() => setActiveView(view)}
      className={`flex items-center gap-2 py-2 px-4 rounded-xl font-medium transition-colors ${
        activeView === view 
        ? 'bg-blue-600 text-white shadow-md' 
        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
      }`}
    >
      <Icon className="w-4 h-4" />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="p-6 font-sans">
      <h1 className="text-3xl font-bold mb-6 text-gray-900">Manajemen Absensi Mapel</h1>
      
      <div className="flex flex-wrap gap-3 mb-6">
        <TabButton view="log" label="Log & Monitor" icon={ListAltIcon} />
        {/* --- UBAH LABEL TAB --- */}
        <TabButton view="generate" label="Manajemen Kode" icon={QrCodeIcon} />
        <TabButton view="input" label="Input Manual" icon={PlusIcon} />
      </div>
      
      {alert.text && (
        <div className={`p-4 mb-4 rounded-xl border ${
          alert.type === 'error' 
          ? 'bg-red-100 text-red-700 border-red-200' 
          : 'bg-green-100 text-green-700 border-green-200'
        }`}>
          <div className="flex items-center">
            {alert.type === 'error' 
              ? <ExclamationTriangleIcon className="w-5 h-5 mr-2" /> 
              : <CheckCircleIcon className="w-5 h-5 mr-2" />}
            <span>{alert.text}</span>
            <button onClick={clearAlert} className="ml-auto font-bold text-lg">&times;</button>
          </div>
        </div>
      )}

      <div className="mt-4">
        {renderContent()}
      </div>

      {/* ... (Modal Edit Status tidak berubah) ... */}
      {isModalOpen && editingRecord && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-md">
            <h3 className="text-xl font-bold mb-2">Edit Status Absensi</h3>
            <p className="text-sm text-gray-600 mb-4">
              Siswa: <span className="font-medium">{editingRecord.student?.name || 'N/A'}</span> <br />
              Tanggal: <span className="font-medium">{formatDisplayDate(editingRecord.dateString)}</span>
            </p>
            <form onSubmit={handleUpdateRecord}>
              <label htmlFor="newStatus" className="font-medium text-gray-700 block mb-1">Status Baru</label>
              <select
                id="newStatus"
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 transition"
              >
                {STATUS_OPTIONS.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isUpdating}
                  className="py-2 px-4 rounded-xl text-gray-700 bg-gray-100 hover:bg-gray-200 font-medium transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className={`py-2 px-4 rounded-xl text-white bg-blue-600 hover:bg-blue-700 font-medium transition ${isUpdating ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {isUpdating ? 'Menyimpan...' : 'Update Status'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* +++ MODAL BARU: LIHAT PENGGUNA KODE +++ */}
      {isUsageModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-md">
            <h3 className="text-xl font-bold mb-2">Pengguna Kode: {selectedCode}</h3>
            {usageLoading && <p className="text-center text-gray-500 py-4">Memuat data pengguna...</p>}
            {!usageLoading && (
              <>
                {usageLog.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">Belum ada siswa yang menggunakan kode ini.</p>
                ) : (
                  <ul className="divide-y divide-gray-200 max-h-60 overflow-y-auto">
                    {usageLog.map(log => (
                      <li key={log._id} className="py-3">
                        <p className="font-medium text-gray-900">{log.student?.name || 'Siswa Dihapus'}</p>
                        <p className="text-sm text-gray-500">{log.student?.email || '-'}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={closeUsageModal}
                className="py-2 px-4 rounded-xl text-gray-700 bg-gray-100 hover:bg-gray-200 font-medium transition"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminAttendancePage;

