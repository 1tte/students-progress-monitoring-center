import React, { useState, useEffect, useRef } from 'react';
// Asumsikan faceapi sudah tersedia secara global atau diinstal melalui npm/yarn
// import * as faceapi from 'face-api.js'; 

const BACKEND_URL = 'http://192.168.1.18:5000/api/face'; 
const USERS_API = 'http://192.168.1.18:5000/api/users/students'; // Asumsi ini endpoint untuk siswa

// Component Utama
const FaceManagement = () => {
  const videoRef = useRef();
  const canvasRef = useRef();
  
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState('');
  const [loadingModels, setLoadingModels] = useState(true);
  const [status, setStatus] = useState('Memuat model...');
  const [isProcessing, setIsProcessing] = useState(false);

  // --- Utility Function: Fetching Users ---
  useEffect(() => {
    // Fungsi untuk mendapatkan daftar siswa
    const fetchUsers = async () => {
      try {
        // Ganti dengan mekanisme autentikasi/header yang sesuai di aplikasi Anda
        const response = await fetch(USERS_API); 
        if (!response.ok) {
          throw new Error('Gagal mengambil daftar pengguna.');
        }
        const data = await response.json();
        setUsers(data);
        if (data.length > 0) {
          setSelectedUser(data[0]._id);
        }
      } catch (error) {
        console.error("Error fetching users:", error);
        setStatus(`Error memuat pengguna: ${error.message}`);
      }
    };
    fetchUsers();
  }, []);

  // --- Model Loading and Webcam Setup ---
  useEffect(() => {
    const loadFaceApiModels = async () => {
      try {
        setStatus('Memuat model Face-API.js...');
        // Menggunakan path /models, pastikan file model berada di folder public/models
        await faceapi.nets.ssdMobilenetv1.loadFromUri('/models');
        await faceapi.nets.faceLandmark68Net.loadFromUri('/models');
        await faceapi.nets.faceRecognitionNet.loadFromUri('/models');
        
        setStatus('Model AI siap. Memulai kamera...');
        setLoadingModels(false);
        startWebcam();
      } catch (error) {
        console.error("Gagal memuat model:", error);
        setStatus('ERROR: Gagal memuat model AI. Cek console dan folder /public/models.');
        setLoadingModels(false);
      }
    };

    if (typeof faceapi !== 'undefined') {
        loadFaceApiModels();
    } else {
        setStatus("ERROR: Face-API.js tidak ditemukan. Pastikan sudah diinstal atau dimuat.");
    }
  }, []);

  const startWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error('Akses webcam ditolak:', error);
      setStatus('ERROR: Akses Webcam Ditolak!');
    }
  };

  // --- Face Registration Logic ---

  const handleRegisterFace = async () => {
    if (loadingModels || isProcessing || !selectedUser) return;

    setIsProcessing(true);
    setStatus('Mendeteksi wajah dan mengambil deskriptor...');
    
    // Konfigurasi deteksi wajah (menggunakan TinyFaceDetectorOptions untuk lebih cepat)
    const detectionOptions = new faceapi.SsdMobilenetv1Options({ minConfidence: 0.7 });

    try {
      const detection = await faceapi.detectSingleFace(videoRef.current, detectionOptions)
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (!detection) {
        setStatus('Gagal: Wajah tidak terdeteksi. Posisikan wajah dengan jelas.');
        setIsProcessing(false);
        return;
      }

      // 1. Gambar kotak wajah di canvas
      const dims = faceapi.matchDimensions(canvasRef.current, videoRef.current, true);
      const resizedDetections = faceapi.resizeResults(detection, dims);
      const ctx = canvasRef.current.getContext('2d');
      ctx.clearRect(0, 0, dims.width, dims.height);
      const drawBox = new faceapi.draw.DrawBox(resizedDetections.detection.box, { 
        label: `Siswa: ${selectedUser}`, 
        boxColor: 'blue' 
      });
      drawBox.draw(canvasRef.current);
      
      // 2. Konversi descriptor ke Array of Numbers
      const descriptorArray = Array.from(detection.descriptor);

      setStatus('Deskriptor wajah terdeteksi. Mengirim ke server...');

      // 3. Kirim ke backend
      const response = await fetch(`${BACKEND_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            userId: selectedUser, 
            descriptor: descriptorArray 
        })
      });

      const result = await response.json();

      if (response.ok) {
        setStatus(`SUKSES! Wajah ${result.name} (${selectedUser}) berhasil didaftarkan.`);
        // Setelah sukses, hapus kotak wajah setelah 2 detik
        setTimeout(() => ctx.clearRect(0, 0, dims.width, dims.height), 2000);
      } else {
        setStatus(`GAGAL Registrasi: ${result.message || 'Error Server.'}`);
      }

    } catch (error) {
      console.error("Error during registration:", error);
      setStatus(`Kesalahan Proses: ${error.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  // Set canvas size on video load
  const handleVideoPlay = () => {
    if (videoRef.current && canvasRef.current) {
        canvasRef.current.width = videoRef.current.offsetWidth;
        canvasRef.current.height = videoRef.current.offsetHeight;
    }
  };

  // --- UI Component ---
  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-6">
        Manajemen Pendaftaran Wajah Siswa
      </h1>
      
      <div className="bg-white p-6 rounded-xl shadow-lg">
        <div className="mb-6 flex flex-col md:flex-row gap-4 items-center">
          <label htmlFor="user-select" className="font-semibold text-gray-700">
            Pilih Siswa:
          </label>
          <select
            id="user-select"
            value={selectedUser}
            onChange={(e) => setSelectedUser(e.target.value)}
            className="p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 md:w-80 w-full"
            disabled={isProcessing}
          >
            {users.length === 0 ? (
                <option value="">Memuat siswa...</option>
            ) : (
                users.map(user => (
                    <option key={user._id} value={user._id}>
                        {user.name} ({user._id})
                    </option>
                ))
            )}
          </select>

          <button
            onClick={handleRegisterFace}
            disabled={isProcessing || loadingModels || !selectedUser || users.length === 0}
            className={`
              p-3 px-6 rounded-lg font-bold text-white shadow-md transition duration-300
              ${isProcessing || loadingModels || !selectedUser ? 'bg-gray-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'}
            `}
          >
            {isProcessing ? 'Memproses...' : 'Daftarkan Wajah'}
          </button>
        </div>

        <div className="p-4 rounded-lg mb-6 shadow-inner" 
             style={{ backgroundColor: isProcessing ? '#ffe0b2' : loadingModels ? '#e0f7fa' : '#f0fff4' }}>
          <p className={`font-semibold ${isProcessing ? 'text-orange-800' : loadingModels ? 'text-cyan-800' : 'text-green-800'}`}>
            Status: {status}
          </p>
        </div>

        {/* Webcam Area */}
        <div className="flex justify-center">
          <div className="relative w-full max-w-lg aspect-video">
            <video 
              ref={videoRef}
              id="video-input" 
              autoPlay 
              muted 
              playsInline 
              onLoadedData={handleVideoPlay}
              className="w-full h-full object-cover rounded-xl shadow-xl transform scaleX(-1)"
              style={{ objectFit: 'cover' }}
            />
            {/* Canvas harus memiliki dimensi yang sama dan posisi absolut di atas video */}
            <canvas 
              ref={canvasRef}
              id="overlay-canvas" 
              className="absolute top-0 left-0 w-full h-full"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default FaceManagement;
