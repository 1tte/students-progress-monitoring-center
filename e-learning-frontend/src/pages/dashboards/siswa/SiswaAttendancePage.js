/*
 * File: C:\Users\tissu\Documents\Gredupedia\[P] SPMC\e-learning-frontend\src\pages\dashboards\siswa\SiswaAttendancePage.js
 *
 * Deskripsi:
 * Halaman ini digunakan oleh Siswa untuk:
 * 1. Memasukkan (redeem) kode absensi yang diberikan oleh Guru.
 * 2. Melihat riwayat absensi mereka sendiri dengan filter.
 *
 * PERBAIKAN:
 * - Implementasi filter (Bulan/Tahun & Status).
 * - Kontrol tampilan form absensi: Form disembunyikan jika absensi hari ini sudah tercatat.
 * - Peningkatan UI Riwayat Absensi.
 */

import React, { useEffect, useState, useCallback, useMemo } from 'react';

// --- Konfigurasi API ---
const API_BASE_URL = 'http://192.168.1.18:5000/api';

// --- Helper Function untuk API Fetch (Fokus ke Cookie Autentikasi) ---
const apiFetch = async (url, options = {}) => {
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    const fetchOptions = {
        ...options,
        headers,
        credentials: 'include',
    };

    const response = await fetch(url, fetchOptions);

    let data;
    try {
        const text = await response.text();
        data = text ? JSON.parse(text) : {};
    } catch (e) {
        throw new Error('Gagal mem-parsing respons dari server.');
    }

    if (!response.ok) {
        throw new Error(data.message || `Error: ${response.status}`);
    }

    return data;
};
// --- Batas Helper API ---

// --- Helper ID ---
const getStudentIdFromLocalStorage = () => {
    try {
        const userInfo = localStorage.getItem('userInfo');
        if (userInfo) {
            const user = JSON.parse(userInfo);
            return user._id || user.id || null;
        }
    } catch (e) {
        console.error("Gagal mem-parsing userInfo dari localStorage", e);
        return null;
    }
    return null;
};
// ------------------------------------------------------------------------------------------


// --- Komponen Ikon ---
const CheckCircleIcon = (props) => (
  <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 512 512" {...props}><path d="M504 256c0 137-111 248-248 248S8 393 8 256 119 8 256 8s248 111 248 248zM227.3 365.7l-88.5-88.5c-4.7-4.7-4.7-12.3 0-17l8.5-8.5c4.7-4.7 12.3-4.7 17 0l67.5 67.5 137.5-137.5c4.7-4.7 12.3-4.7 17 0l8.5 8.5c4.7 4.7 4.7 12.3 0 17l-156.5 156.5c-4.7 4.7-12.3 4.7-17 0z"></path></svg>
);
const ExclamationTriangleIcon = (props) => (
  <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 576 512" {...props}><path d="M569.517 440.013C587.975 472.247 564.818 512 527.973 512H48.027C11.181 512-11.974 472.244 6.487 440.013L246.487 56.013C264.935 23.784 311.064 23.789 329.513 56.013L569.517 440.013zM288 354a24 24 0 1 0 0 48 24 24 0 1 0 0-48zm-16-103.496V120h32v130.504L288 332l-16-81.496z"></path></svg>
);
// --------------------------------------------------------

// --- Fungsi Helper Tampilan ---
const formatDisplayDate = (dateString, includeTime = false) => {
    try {
        const date = new Date(dateString);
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

const getStatusRing = (status) => {
    switch (status) {
        case 'Hadir': return 'ring-green-600/20';
        case 'Izin': return 'ring-blue-600/20';
        case 'Sakit': return 'ring-yellow-600/20';
        case 'Alpa': return 'ring-red-600/20';
        default: return 'ring-gray-600/20';
    }
};

// --------------------------------------------------------

// --- Komponen Absensi Riwayat Mobile (Mobile Log Item) ---
const MobileAttendanceLogItem = ({ log }) => (
    <li className="p-4 bg-white border border-gray-200 rounded-lg shadow-sm mb-3 hover:shadow-md transition">
        <div className="flex justify-between items-center mb-2 border-b border-gray-100 pb-2">
            <p className="text-xs font-semibold uppercase text-gray-500">
                {formatDisplayDate(log.dateString)}
            </p>
            <span className={`px-3 py-1 text-xs font-medium rounded-full ring-1 ring-inset ${getStatusBadge(log.status)} ${getStatusRing(log.status)}`}>
                {log.status}
            </span>
        </div>
        <p className="text-sm font-medium text-gray-800 mb-1">
            **{log.course?.title || (log.usedCode ? `Kode: ${log.usedCode}` : 'Manual Admin')}**
        </p>
        <p className="text-xs text-gray-600">
            Dicatat oleh: {log.recordedBy?.name || (log.usedCode ? 'Sistem (via Kode)' : 'Sistem')}
        </p>
    </li>
);
// --------------------------------------------------------


// --- Komponen Utama Halaman Absensi Siswa ---
const SiswaAttendancePage = () => {
    // State untuk form redeem kode
    const [code, setCode] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // State Riwayat
    const [myLog, setMyLog] = useState([]);
    const [isLoadingLog, setIsLoadingLog] = useState(true);
    
    // State Notifikasi
    const [alert, setAlert] = useState({ type: '', text: '' });
    const clearAlert = () => setAlert({ type: '', text: '' });

    // State Kontrol Tampilan Form
    const [isAttendanceForTodayDone, setIsAttendanceForTodayDone] = useState(false);

    // State Filter
    const today = useMemo(() => new Date(), []);
    const [filterMonth, setFilterMonth] = useState(String(today.getMonth() + 1).padStart(2, '0'));
    const [filterYear, setFilterYear] = useState(String(today.getFullYear()));
    const [filterStatus, setFilterStatus] = useState(''); // '' untuk Semua

    // --- Fungsi Helper: Cek Apakah Absensi Hari Ini Sudah Selesai ---
    const checkTodayAttendance = (logData) => {
        const todayStr = formatDisplayDate(new Date(), false);
        const alreadyDone = logData.some(log => formatDisplayDate(log.dateString, false) === todayStr);
        setIsAttendanceForTodayDone(alreadyDone);
    };

    // --- Fungsi Fetch Riwayat Absensi ---
    const fetchMyLog = useCallback(async () => {
        setIsLoadingLog(true);
        try {
            // Kita harus memanggil endpoint umum, lalu melakukan filter di client
            // Jika backend mendukung filter, ganti URL ini:
            const data = await apiFetch(`${API_BASE_URL}/attendance/my`);
            setMyLog(data);
            checkTodayAttendance(data);
        } catch (error) {
            console.error('Failed to fetch attendance log:', error);
            setAlert({ type: 'error', text: `Gagal memuat riwayat: ${error.message}. (Mungkin token expired/hilang)` });
            setIsAttendanceForTodayDone(true); // Asumsi gagal memuat = tidak bisa absen
        } finally {
            setIsLoadingLog(false);
        }
    }, []);

    // --- Efek: Muat riwayat saat komponen dimuat ---
    useEffect(() => {
        fetchMyLog();
    }, [fetchMyLog]);

    // --- Handler: Submit Kode Absensi ---
    const handleRedeemCode = async (e) => {
        e.preventDefault();
        if (!code) {
            setAlert({ type: 'error', text: 'Kode tidak boleh kosong.' });
            return;
        }

        setIsSubmitting(true);
        clearAlert();

        const studentId = getStudentIdFromLocalStorage();

        if (!studentId) {
            setAlert({
                type: 'error',
                text: 'ID Siswa tidak ditemukan di browser. Mohon login ulang.'
            });
            setIsSubmitting(false);
            return;
        }

        try {
            const data = await apiFetch(`${API_BASE_URL}/attendance/redeem-code`, {
                method: 'POST',
                body: JSON.stringify({
                    code: code.toUpperCase(),
                    studentId: studentId
                }),
            });

            // Sukses
            setAlert({ type: 'success', text: data.message });
            setCode('');
            fetchMyLog(); // Refresh riwayat dan status absensi hari ini

        } catch (error) {
            console.error('Error redeeming code:', error);
            setAlert({ type: 'error', text: error.message });
        } finally {
            setIsSubmitting(false);
        }
    };

    // --- Filtering Logic ---
    const filteredLog = useMemo(() => {
        return myLog.filter(log => {
            const logDate = new Date(log.dateString);
            // Koreksi timezone agar filter bekerja berdasarkan tanggal lokal
            logDate.setMinutes(logDate.getMinutes() + logDate.getTimezoneOffset());
            
            const logMonth = String(logDate.getMonth() + 1).padStart(2, '0');
            const logYear = String(logDate.getFullYear());

            const isMonthMatch = !filterMonth || logMonth === filterMonth;
            const isYearMatch = !filterYear || logYear === filterYear;
            const isStatusMatch = !filterStatus || log.status === filterStatus;

            return isMonthMatch && isYearMatch && isStatusMatch;
        }).sort((a, b) => new Date(b.dateString) - new Date(a.dateString)); // Urutkan terbaru
    }, [myLog, filterMonth, filterYear, filterStatus]);
    
    // --- Data Tahun untuk Filter (otomatis) ---
    const availableYears = useMemo(() => {
        const years = new Set();
        myLog.forEach(log => {
            const date = new Date(log.dateString);
            date.setMinutes(date.getMinutes() + date.getTimezoneOffset());
            years.add(date.getFullYear());
        });
        return [...years].sort((a, b) => b - a); // Urutkan dari tahun terbaru
    }, [myLog]);


    // --- Render Komponen ---
    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-6 font-sans">
            <h1 className="text-3xl font-extrabold mb-6 text-gray-900 border-b pb-3">
                Absensi Saya
            </h1>

            {/* --- Notifikasi Alert --- */}
            {alert.text && (
                <div className={`p-4 mb-6 rounded-lg border-l-4 shadow-sm ${
                    alert.type === 'error'
                    ? 'bg-red-50 text-red-800 border-red-500'
                    : 'bg-green-50 text-green-800 border-green-500'
                }`}>
                    <div className="flex items-center">
                        {alert.type === 'error'
                          ? <ExclamationTriangleIcon className="w-5 h-5 mr-3 flex-shrink-0" />
                          : <CheckCircleIcon className="w-5 h-5 mr-3 flex-shrink-0" />}
                        <span className="text-sm font-medium flex-grow">{alert.text}</span>
                        <button onClick={clearAlert} className="ml-4 font-bold text-xl text-gray-500 hover:text-gray-700 transition">&times;</button>
                    </div>
                </div>
            )}
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
                {/* --- Kolom Kiri: Form Redeem Kode (Conditional) --- */}
                <div className={`lg:col-span-1 ${isAttendanceForTodayDone && 'hidden lg:block'}`}>
                    {!isLoadingLog && !isAttendanceForTodayDone ? (
                        <div className="bg-white p-6 md:p-8 rounded-xl shadow-lg border border-blue-100 sticky top-4">
                            <h2 className="text-2xl font-bold mb-4 text-blue-600">Absen Hari Ini</h2>
                            <p className="text-sm text-gray-600 mb-6">
                                Masukkan kode absensi yang diberikan oleh Guru Anda untuk mencatat kehadiran.
                            </p>
                            <form onSubmit={handleRedeemCode}>
                                <div className="flex flex-col gap-4">
                                    <div>
                                        <input
                                            type="text"
                                            id="code"
                                            name="code"
                                            value={code}
                                            onChange={(e) => setCode(e.target.value.toUpperCase())}
                                            className="w-full text-center p-4 border-2 border-dashed border-gray-300 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition tracking-widest font-mono text-xl uppercase"
                                            placeholder="KODE (misal: ABC123)"
                                            disabled={isSubmitting}
                                            maxLength={6}
                                            autoCapitalize="characters"
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={isSubmitting || !code}
                                        className={`w-full py-3 rounded-xl text-white font-semibold flex items-center justify-center transition-all duration-200 ${
                                            isSubmitting || !code ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800 shadow-md hover:shadow-lg'
                                        }`}
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                                Memproses...
                                            </>
                                        ) : (
                                            'Cek Kehadiran'
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    ) : (
                        <div className="bg-white p-6 rounded-xl shadow-lg border border-green-100 lg:sticky top-4">
                            <h2 className="text-xl font-bold text-green-600 mb-2">Absensi Hari Ini</h2>
                            <p className="text-sm text-gray-600 flex items-center">
                                <CheckCircleIcon className="w-5 h-5 mr-2 text-green-500" />
                                Anda **sudah tercatat** hadir hari ini.
                            </p>
                        </div>
                    )}
                </div>

                {/* --- Kolom Kanan: Riwayat Absensi (Filter + List) --- */}
                <div className={`lg:col-span-2 ${!isLoadingLog && isAttendanceForTodayDone ? 'lg:col-span-3' : 'lg:col-span-2'}`}>
                    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                        <h2 className="text-2xl font-bold mb-4 text-gray-800">Riwayat Absensi</h2>
                        
                        {/* --- Filter Section --- */}
                        <div className="mb-6 p-4 border rounded-lg bg-gray-50 grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                                <label htmlFor="filterStatus" className="text-xs font-medium text-gray-700 block mb-1">Status Kehadiran</label>
                                <select
                                    id="filterStatus"
                                    value={filterStatus}
                                    onChange={(e) => setFilterStatus(e.target.value)}
                                    className="w-full p-2 border rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
                                >
                                    <option value="">Semua Status</option>
                                    <option value="Hadir">Hadir</option>
                                    <option value="Izin">Izin</option>
                                    <option value="Sakit">Sakit</option>
                                    <option value="Alpa">Alpa</option>
                                </select>
                            </div>
                            
                            <div>
                                <label htmlFor="filterMonth" className="text-xs font-medium text-gray-700 block mb-1">Bulan</label>
                                <select
                                    id="filterMonth"
                                    value={filterMonth}
                                    onChange={(e) => setFilterMonth(e.target.value)}
                                    className="w-full p-2 border rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
                                >
                                    <option value="">Semua Bulan</option>
                                    {Array.from({ length: 12 }, (_, i) => (
                                        <option 
                                            key={i + 1} 
                                            value={String(i + 1).padStart(2, '0')}>
                                                {new Date(0, i).toLocaleDateString('id-ID', { month: 'long' })}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label htmlFor="filterYear" className="text-xs font-medium text-gray-700 block mb-1">Tahun</label>
                                <select
                                    id="filterYear"
                                    value={filterYear}
                                    onChange={(e) => setFilterYear(e.target.value)}
                                    className="w-full p-2 border rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
                                >
                                    <option value="">Semua Tahun</option>
                                    {availableYears.map(year => (
                                        <option key={year} value={String(year)}>{year}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        
                        {/* --- Log/List Section --- */}
                        {isLoadingLog ? (
                            <p className="text-center text-gray-500 py-8">Memuat riwayat absensi...</p>
                        ) : (
                            <>
                                {filteredLog.length === 0 ? (
                                    <div className="text-center py-10">
                                        <span role="img" aria-label="magnifying glass emoji" className="text-4xl block mb-2">🔎</span>
                                        <p className="text-gray-500">Tidak ada data absensi yang cocok dengan filter Anda.</p>
                                        <button 
                                            onClick={() => {setFilterStatus(''); setFilterMonth(String(today.getMonth() + 1).padStart(2, '0')); setFilterYear(String(today.getFullYear()))}} 
                                            className="mt-4 text-blue-600 hover:text-blue-800 text-sm font-medium"
                                        >
                                            Reset Filter
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        {/* Tampilan Mobile: List Card (Visible pada layar kecil) */}
                                        <ul className="block sm:hidden space-y-3">
                                            {filteredLog.map((log) => (
                                                <MobileAttendanceLogItem key={log._id} log={log} />
                                            ))}
                                        </ul>

                                        {/* Tampilan Desktop/Tablet: Tabel (Hidden pada layar kecil) */}
                                        <div className="hidden sm:block overflow-x-auto">
                                            <table className="min-w-full divide-y divide-gray-200">
                                                <thead className="bg-gray-50">
                                                    <tr>
                                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal</th>
                                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mata Pelajaran</th>
                                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dicatat Oleh</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="bg-white divide-y divide-gray-100">
                                                    {filteredLog.map((log) => (
                                                        <tr key={log._id} className="hover:bg-gray-50 transition duration-150">
                                                            <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                                {formatDisplayDate(log.dateString)}
                                                            </td>
                                                            <td className="px-4 py-4 whitespace-nowrap text-sm">
                                                                <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ring-1 ring-inset ${getStatusBadge(log.status)} ${getStatusRing(log.status)}`}>
                                                                    {log.status}
                                                                </span>
                                                            </td>
                                                            <td className="px-4 py-4 whitespace-normal text-sm text-gray-700">
                                                                {log.course?.title || (log.usedCode ? `Kode: ${log.usedCode}` : 'Manual Admin')}
                                                            </td>
                                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                {log.recordedBy?.name || (log.usedCode ? 'Sistem (via Kode)' : 'Sistem')}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SiswaAttendancePage;