import React, { useState, useEffect, useRef, useCallback } from 'react';
import * as faceapi from 'face-api.js'; 

// --- URL Backend (Telah diperbaiki dan dipisahkan untuk kejelasan) ---
const USERS_API = 'http://localhost:5000/api/users/students';
const FACE_API_BASE = 'http://localhost:5000/api/face'; 
const ATTENDANCE_CHECKIN_API = 'http://localhost:5000/api/attendance/checkin'; // Perbaikan endpoint
const ATTENDANCE_LOG_API = 'http://localhost:5000/api/attendance/log'; 
// --- End URL Backend ---

// Component Utama
const IntegratedFaceSystem = () => {
    const videoRef = useRef();
    const canvasRef = useRef();
    
    // State Aplikasi Global
    const [mode, setMode] = useState('register'); // 'register', 'attendance', atau 'log'
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState('');
    const [loadingModels, setLoadingModels] = useState(true);
    const [status, setStatus] = useState('Memuat model...');
    const [isProcessing, setIsProcessing] = useState(false);
    
    // State Khusus Registrasi (Multi-Snapshot)
    const [captureCount, setCaptureCount] = useState(0);
    const descriptorsToRegister = useRef([]);

    // State Khusus Absensi & Log
    const faceMatcherRef = useRef(null);
    const [attendanceLog, setAttendanceLog] = useState([]); // Log kehadiran dari backend
    const [sessionLog, setSessionLog] = useState([]); // Log check-in sesi saat ini (untuk UI)
    const intervalId = useRef(null); 

    // --- Utility Functions ---

    const clearCanvas = () => {
        if (canvasRef.current) {
            const ctx = canvasRef.current.getContext('2d');
            ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        }
    };
    
    const drawDetectionBox = (detection, color, label) => {
        const dims = faceapi.matchDimensions(canvasRef.current, videoRef.current, true);
        const resizedDetections = faceapi.resizeResults(detection, dims);
        new faceapi.draw.DrawBox(resizedDetections.detection.box, { 
            label: label, 
            boxColor: color 
        }).draw(canvasRef.current);
    };

    const handleStopAttendance = useCallback(() => {
        clearInterval(intervalId.current);
        intervalId.current = null;
        setIsProcessing(false);
        setStatus('Absensi dihentikan.');
        clearCanvas();
    }, []);

    // --- 1. Model Loading, Webcam Setup, dan Fetch Data ---
    
    const fetchUsers = async () => {
        try {
            const response = await fetch(USERS_API); 
            const data = await response.json();
            setUsers(data);
            if (data.length > 0 && !selectedUser) {
                setSelectedUser(data[0]._id);
            }
        } catch (error) {
            console.error("Error fetching users:", error);
            setStatus(`Error memuat pengguna: ${error.message}`);
        }
    };

    const startWebcam = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 480, height: 360 } });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
        } catch (error) {
            console.error('Akses webcam ditolak:', error);
            setStatus('ERROR: Akses Webcam Ditolak! Pastikan izin diberikan.');
        }
    };

    useEffect(() => {
        const loadModels = async () => {
            try {
                setStatus('Memuat model Face-API.js...');
                await faceapi.nets.ssdMobilenetv1.loadFromUri('/models');
                await faceapi.nets.faceLandmark68Net.loadFromUri('/models');
                await faceapi.nets.faceRecognitionNet.loadFromUri('/models');
                
                setStatus('Model AI siap. Memulai kamera...');
                setLoadingModels(false);
                startWebcam();
                fetchUsers();
            } catch (error) {
                console.error("Gagal memuat model:", error);
                setStatus('ERROR: Gagal memuat model AI. Cek console dan folder /public/models.');
                setLoadingModels(false);
            }
        };

        loadModels();
        
        return () => {
            handleStopAttendance();
            if (videoRef.current && videoRef.current.srcObject) {
                videoRef.current.srcObject.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    const handleVideoPlay = () => {
        if (videoRef.current && canvasRef.current) {
            const { offsetWidth, offsetHeight } = videoRef.current;
            canvasRef.current.width = offsetWidth;
            canvasRef.current.height = offsetHeight;
        }
    };
    
    const fetchAttendanceLog = async () => {
        setStatus('Mengambil log kehadiran...');
        try {
            const response = await fetch(ATTENDANCE_LOG_API); 
            if (!response.ok) throw new Error('Gagal mengambil log kehadiran.');
            
            const data = await response.json();
            setAttendanceLog(data);
            setStatus(`Log kehadiran (${data.length} entri) berhasil dimuat.`);
        } catch (error) {
            console.error("Error fetching log:", error);
            setStatus(`❌ Error memuat log: ${error.message}`);
        }
    };
    
    // Dipanggil saat mode berubah
    useEffect(() => {
        handleStopAttendance();
        clearCanvas();
        if (mode === 'attendance') {
            loadRegisteredFaces();
            setSessionLog([]); 
        } else if (mode === 'log') {
            fetchAttendanceLog();
        } else {
            // Jika kembali ke register, reset snapshot count
            setCaptureCount(0);
            descriptorsToRegister.current = [];
        }
    }, [mode, handleStopAttendance]);


    // --- 2. Fungsionalitas Registrasi/Manajemen Wajah (CRUD) ---
    
    // Pendaftaran Multi-Jepret
    const handleSnapshot = async () => {
        if (loadingModels || isProcessing || !selectedUser || captureCount >= 5) return;
        setIsProcessing(true);
        setStatus(`Jepret ke ${captureCount + 1}/5: Mendeteksi wajah...`);
        
        try {
            const detection = await faceapi.detectSingleFace(
                videoRef.current, 
                new faceapi.SsdMobilenetv1Options({ minConfidence: 0.7 })
              )
              .withFaceLandmarks()
              .withFaceDescriptor();

            if (!detection) {
                setStatus(`Gagal Jepret ${captureCount + 1}: Wajah tidak terdeteksi. Coba lagi.`);
                setIsProcessing(false);
                return;
            }

            drawDetectionBox(detection, 'orange', `Jepret ${captureCount + 1}/5`);

            const descriptorArray = Array.from(detection.descriptor);
            descriptorsToRegister.current.push(descriptorArray);

            const newCount = captureCount + 1;
            setCaptureCount(newCount);
            
            setStatus(`✅ Jepret ke ${newCount}/5 berhasil.`);
            setTimeout(() => clearCanvas(), 500);
            
            if (newCount >= 5) {
                await sendRegistrationData();
            }

        } catch (error) {
            console.error("Error during snapshot:", error);
            setStatus(`❌ Kesalahan Proses Jepret: ${error.message}`);
        } finally {
            if (captureCount < 4) {
                setIsProcessing(false);
            }
        }
    };
    
    // Mengirim 5 descriptor ke backend
    const sendRegistrationData = async () => {
        setStatus('Mengirim 5 data descriptor ke server...');
        try {
            const response = await fetch(`${FACE_API_BASE}/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    userId: selectedUser, 
                    descriptors: descriptorsToRegister.current // Mengirim array of arrays
                })
            });

            const result = await response.json();

            if (response.ok) {
                setStatus(`✅ SUKSES! Wajah ${result.name || selectedUser} berhasil didaftarkan.`);
                setCaptureCount(0);
                descriptorsToRegister.current = [];
            } else {
                setStatus(`❌ GAGAL Registrasi: ${result.message || 'Error Server.'}`);
            }
            
        } catch (error) {
            console.error("Error sending registration:", error);
            setStatus(`❌ Kesalahan Jaringan/Server: ${error.message}`);
        } finally {
            setIsProcessing(false);
        }
    }

    const handleDeleteFace = async () => {
        if (loadingModels || isProcessing || !selectedUser) return;
        if (!window.confirm(`Yakin ingin menghapus data wajah untuk Siswa ID: ${selectedUser}?`)) return;

        setIsProcessing(true);
        setStatus(`Menghapus data wajah untuk ${selectedUser}...`);

        try {
            const response = await fetch(`${FACE_API_BASE}/delete/${selectedUser}`, { method: 'DELETE' });
            const result = await response.json();

            if (response.ok) {
                setStatus(`🗑️ SUKSES! Data wajah untuk ${selectedUser} berhasil dihapus.`);
                setCaptureCount(0);
                descriptorsToRegister.current = []; 
                loadRegisteredFaces(); // Refresh data wajah setelah dihapus
            } else {
                setStatus(`❌ GAGAL Hapus: ${result.message || 'Error Server.'}`);
            }
            
        } catch (error) {
            console.error("Error during deletion:", error);
            setStatus(`❌ Kesalahan Proses Hapus: ${error.message}`);
        } finally {
            setIsProcessing(false);
        }
    };

    // --- 3. Fungsionalitas Absensi Wajah ---

    const loadRegisteredFaces = async () => {
        setStatus('Mengambil data wajah terdaftar...');
        try {
            // Endpoint /all harus mengembalikan array of objects, dengan setiap object memiliki array 'descriptors'
            const response = await fetch(`${FACE_API_BASE}/all`); 
            if (!response.ok) throw new Error('Gagal mengambil data wajah terdaftar.');
            
            const data = await response.json();
            
            if (data.length === 0) {
                setStatus('⚠️ Peringatan: Tidak ada data wajah terdaftar. Absensi dibatasi.');
                faceMatcherRef.current = null;
                return;
            }

            const labeledDescriptors = data.map(user => {
                const floatDescriptors = (user.descriptors || []).map(descArr => new Float32Array(descArr));
                return new faceapi.LabeledFaceDescriptors(user.name, floatDescriptors);
            });

            faceMatcherRef.current = new faceapi.FaceMatcher(labeledDescriptors, 0.6);
            setStatus(`👍 ${labeledDescriptors.length} wajah terdaftar siap untuk absensi!`);

        } catch (error) {
            console.error("Error memuat data wajah:", error);
            setStatus(`❌ Error memuat data wajah: ${error.message}`);
        }
    };

    const handleStartAttendance = async () => {
        if (loadingModels || isProcessing || !faceMatcherRef.current) {
            setStatus('Tidak bisa memulai: Model belum siap atau data wajah belum dimuat.');
            return;
        }

        setIsProcessing(true);
        setStatus('Memulai proses absensi... Cari wajah Anda.');
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const detectionOptions = new faceapi.SsdMobilenetv1Options({ minConfidence: 0.7 });

        if (intervalId.current) clearInterval(intervalId.current);
        
        intervalId.current = setInterval(async () => {
            if (!video || video.paused || video.ended) {
                handleStopAttendance();
                return;
            }
            
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            try {
                const detections = await faceapi.detectAllFaces(video, detectionOptions)
                    .withFaceLandmarks()
                    .withFaceDescriptors();

                if (detections.length === 0) return;

                detections.forEach(async (detection) => {
                    const bestMatch = faceMatcherRef.current.findBestMatch(detection.descriptor);
                    const isKnown = bestMatch.label !== 'unknown';
                    
                    const boxColor = isKnown ? 'green' : 'red';
                    drawDetectionBox(detection, boxColor, isKnown ? `✅ ${bestMatch.label}` : `❌ Asing (${bestMatch.distance.toFixed(2)})`);

                    // Rekam Absensi jika wajah dikenal dan belum check-in di sesi ini
                    if (isKnown && !sessionLog.some(log => log.name === bestMatch.label)) {
                        await recordAttendance(bestMatch.label);
                    }
                });

            } catch (error) {
                console.error("Error deteksi wajah:", error);
            }
        }, 1500); // Interval diperpanjang sedikit untuk stabilitas
    };
    
    const recordAttendance = async (name) => {
        const checkinTime = new Date().toISOString();
        
        setSessionLog(prev => [...prev, { name: name, time: checkinTime }]); 
        setStatus(`Absensi terdeteksi untuk: ${name}! Merekam...`);

        try {
            // Menggunakan ATTENDANCE_CHECKIN_API yang sudah diperbaiki: /api/attendance/checkin
            const response = await fetch(ATTENDANCE_CHECKIN_API, { 
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ studentName: name, time: checkinTime })
            });
            
            const result = await response.json();

            if (response.ok) {
                setStatus(`✔️ Check-in SUKSES untuk ${name}.`);
                fetchAttendanceLog(); // Refresh log global
            } else {
                setStatus(`⚠️ Gagal Check-in ${name}: ${result.message || 'Error Server.'}`);
            }
            
        } catch (error) {
            console.error("Error record attendance:", error);
            setStatus(`❌ Kesalahan Jaringan saat check-in ${name}.`);
        }
    }
    
    // --- 4. UI Component ---
    const getModeTitle = () => {
        if (mode === 'register') return '👤 Manajemen Wajah (Daftar & Hapus)';
        if (mode === 'attendance') return '⏱️ Absensi Kehadiran (Scan Wajah)';
        return '📊 Log Kehadiran';
    }
    
    const isRegisterModeActive = mode === 'register';
    const isAttendanceModeActive = mode === 'attendance';
    const isLogModeActive = mode === 'log';


    return (
        <div className="p-4 md:p-8 bg-gray-50 min-h-screen font-sans">
            <h1 className="text-3xl font-extrabold text-gray-900 mb-6 border-b pb-2">
                Sistem Pengenalan Wajah & Kehadiran Terpadu
            </h1>
            
            {/* Navigasi Mode */}
            <div className="flex mb-6 border-b border-gray-200">
                {['register', 'attendance', 'log'].map((m) => (
                    <button
                        key={m}
                        onClick={() => setMode(m)}
                        className={`py-2 px-4 font-semibold transition duration-200 text-sm md:text-base
                            ${mode === m ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-indigo-600'}
                        `}
                        disabled={isProcessing}
                    >
                        {m === 'register' ? 'Daftar Wajah' : m === 'attendance' ? 'Absensi Scan' : 'Log Kehadiran'}
                    </button>
                ))}
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-2xl">
                <h2 className="text-xl font-bold mb-4 text-indigo-700">{getModeTitle()}</h2>

                {/* Status Global */}
                <div className="p-3 rounded-lg mb-6 shadow-inner" 
                      style={{ backgroundColor: isProcessing ? '#ffe0b2' : loadingModels ? '#e0f7fa' : '#f0fff4' }}>
                    <p className={`font-semibold ${isProcessing ? 'text-orange-800' : loadingModels ? 'text-cyan-800' : 'text-green-800'}`}>
                        Status: **{status}**
                    </p>
                </div>

                {/* Area Webcam (Hanya Tampil di mode Register & Attendance) */}
                {(isRegisterModeActive || isAttendanceModeActive) && (
                    <div className="flex justify-center mb-6">
                        <div className="relative w-full max-w-lg aspect-video border border-gray-300 rounded-xl">
                            <video 
                                ref={videoRef}
                                id="video-input" 
                                autoPlay 
                                muted 
                                playsInline 
                                onLoadedData={handleVideoPlay}
                                className="w-full h-full object-cover rounded-xl shadow-inner transform scaleX(-1)"
                                style={{ objectFit: 'cover' }}
                            />
                            <canvas 
                                ref={canvasRef}
                                id="overlay-canvas" 
                                className="absolute top-0 left-0 w-full h-full"
                            />
                            {loadingModels && (
                                <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-xl">
                                    <p className="text-white text-xl font-bold">Memuat Model...</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}


                {/* --- Kontrol Registrasi (Multi-Snapshot) --- */}
                {isRegisterModeActive && (
                    <div className="border-t pt-4">
                        <div className="flex flex-wrap gap-4 items-center mb-4">
                            <label htmlFor="user-select" className="font-semibold text-gray-700">Pilih Siswa:</label>
                            <select
                                id="user-select"
                                value={selectedUser}
                                onChange={(e) => setSelectedUser(e.target.value)}
                                className="p-3 border border-gray-300 rounded-lg shadow-sm w-full md:w-auto flex-grow"
                                disabled={isProcessing}
                            >
                                {users.length === 0 ? (<option value="">Memuat siswa...</option>) : (
                                    users.map(user => (<option key={user._id} value={user._id}>{user.name} ({user._id})</option>))
                                )}
                            </select>
                        </div>
                        <div className="flex flex-wrap gap-4 items-center">
                            <button
                                onClick={handleSnapshot}
                                disabled={isProcessing || loadingModels || !selectedUser || captureCount >= 5}
                                className={`p-3 px-6 rounded-lg font-bold text-white shadow-md transition duration-300 ${
                                    isProcessing || loadingModels || !selectedUser || captureCount >= 5 ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'
                                }`}
                            >
                                {captureCount < 5 ? `Jepret Wajah (${captureCount}/5)` : 'Selesai! Mengirim...'}
                            </button>
                            
                            <button
                                onClick={handleDeleteFace}
                                disabled={isProcessing || loadingModels || !selectedUser}
                                className={`p-3 px-6 rounded-lg font-bold text-white shadow-md transition duration-300 ${
                                    isProcessing || loadingModels || !selectedUser ? 'bg-gray-400 cursor-not-allowed' : 'bg-red-600 hover:bg-red-700'
                                }`}
                            >
                                Hapus Wajah
                            </button>
                        </div>
                        <p className="mt-3 text-sm text-gray-500">
                            Ambil 5 jepretan dengan posisi/ekspresi wajah yang berbeda untuk akurasi terbaik.
                        </p>
                    </div>
                )}
                
                {/* --- Kontrol Absensi --- */}
                {isAttendanceModeActive && (
                    <div className="border-t pt-4">
                        <div className="flex flex-wrap gap-4 items-center mb-6">
                            {intervalId.current === null ? (
                                <button
                                    onClick={handleStartAttendance}
                                    disabled={loadingModels || isProcessing || !faceMatcherRef.current}
                                    className={`p-3 px-6 rounded-lg font-bold text-white shadow-md transition duration-300 ${
                                        loadingModels || isProcessing || !faceMatcherRef.current ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
                                    }`}
                                >
                                    Mulai Absensi Wajah
                                </button>
                            ) : (
                                <button
                                    onClick={handleStopAttendance}
                                    className="p-3 px-6 rounded-lg font-bold text-white shadow-md transition duration-300 bg-red-600 hover:bg-red-700"
                                >
                                    Stop Absensi
                                </button>
                            )}
                            <button
                                onClick={loadRegisteredFaces}
                                disabled={isProcessing || loadingModels}
                                className="p-3 px-6 rounded-lg font-bold text-indigo-600 border border-indigo-600 hover:bg-indigo-50 transition duration-300"
                            >
                                Refresh Data Wajah
                            </button>
                        </div>

                        {/* Log Absensi Sesi Ini */}
                        <h3 className="text-lg font-semibold mt-4">Log Check-in Sesi Ini:</h3>
                        <div className="bg-gray-100 p-4 rounded-lg h-32 overflow-y-auto">
                            {sessionLog.length === 0 ? (
                                <p className="text-gray-500">Belum ada siswa yang berhasil Check-in.</p>
                            ) : (
                                <ul className="list-disc list-inside space-y-1">
                                    {sessionLog.map((log, index) => (
                                        <li key={index} className="text-green-700 font-medium text-sm">
                                            {log.name} - **Check-in Berhasil** pada {new Date(log.time).toLocaleTimeString()}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                )}
                
                {/* --- Log Kehadiran --- */}
                {isLogModeActive && (
                    <div className="border-t pt-4">
                        <div className="flex justify-end mb-4">
                            <button 
                                onClick={fetchAttendanceLog}
                                disabled={isProcessing}
                                className="p-2 px-4 rounded-lg font-bold text-sm text-indigo-600 border border-indigo-600 hover:bg-indigo-50 transition duration-300"
                            >
                                Muat Ulang Log
                            </button>
                        </div>
                        <div className="bg-gray-100 p-4 rounded-lg shadow-inner max-h-96 overflow-y-auto">
                            {attendanceLog.length === 0 ? (
                                <p className="text-gray-500 text-center py-10">Tidak ada data log kehadiran yang ditemukan.</p>
                            ) : (
                                <table className="min-w-full divide-y divide-gray-300">
                                    <thead className="bg-gray-200 sticky top-0">
                                        <tr>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Siswa</th>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Tanggal</th>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Waktu Checkin</th>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {/* Memastikan data ditampilkan dari log backend, dengan detail waktu lengkap */}
                                        {attendanceLog.map((log) => (
                                            <tr key={log._id} className="hover:bg-green-50/50">
                                                <td className="px-3 py-2 whitespace-nowrap text-sm font-medium text-gray-900">{log.studentName}</td>
                                                <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-500">{new Date(log.date).toLocaleDateString()}</td>
                                                <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-500">{new Date(log.date).toLocaleTimeString()}</td>
                                                <td className="px-3 py-2 whitespace-nowrap text-sm">
                                                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                                        {log.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        )).reverse()} 
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default IntegratedFaceSystem;