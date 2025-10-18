import React, { useRef, useEffect, useState } from 'react';
import Webcam from 'react-webcam';
import * as faceapi from 'face-api.js';

// The API base URL. Replace this with your actual backend endpoint.
const API_BASE_URL = 'http://localhost:5000/api/attendance';

const AdminAttendancePage = () => {
  // State to manage which view is currently active
  const [activeView, setActiveView] = useState('register'); // 'register', 'view', 'cctv'

  // --- Common state for the whole page ---
  const [alertMessage, setAlertMessage] = useState({ type: '', text: '' });
  const clearAlert = () => setAlertMessage({ type: '', text: '' });
  
  // ========================================================================
  // Face Registration State & Logic
  // ========================================================================
  const webcamRef = useRef(null);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [studentName, setStudentName] = useState('');
  const [isCapturing, setIsCapturing] = useState(false);
  const [message, setMessage] = useState('Memuat model deteksi wajah...');
  const isMounted = useRef(true);

  // Load face-api.js models on component mount
  useEffect(() => {
    isMounted.current = true;
    const loadModels = async () => {
      const MODEL_URL = '/models';
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
        ]);
        if (isMounted.current) {
          setModelsLoaded(true);
          setMessage('Model berhasil dimuat. Masukkan nama siswa dan klik "Daftarkan Wajah".');
        }
      } catch (error) {
        console.error('Failed to load models:', error);
        setMessage('Gagal memuat model. Silakan periksa koneksi internet Anda.');
      }
    };
    loadModels();
    return () => {
      isMounted.current = false;
    };
  }, []);

  const handleCaptureAndRegister = async () => {
    if (!studentName) {
      setAlertMessage({ type: 'error', text: 'Nama siswa harus diisi.' });
      return;
    }
    if (!modelsLoaded) {
      setAlertMessage({ type: 'error', text: 'Model belum siap.' });
      return;
    }

    setIsCapturing(true);
    setMessage('Menganalisis wajah...');
    clearAlert();
    
    try {
      const video = webcamRef.current.video;
      const detections = await faceapi.detectSingleFace(video, new faceapi.TinyFaceDetectorOptions()).withFaceLandmarks().withFaceDescriptor();

      if (!detections) {
        setMessage('Wajah tidak terdeteksi. Pastikan wajah terlihat jelas di kamera.');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/register-face`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: studentName,
          descriptor: Array.from(detections.descriptor),
        }),
      });

      if (response.ok) {
        setMessage(`Wajah ${studentName} berhasil didaftarkan!`);
        setStudentName('');
        setAlertMessage({ type: 'success', text: `Wajah ${studentName} berhasil didaftarkan!` });
      } else {
        const errorData = await response.json();
        setAlertMessage({ type: 'error', text: `Gagal mendaftarkan wajah: ${errorData.message}` });
      }
    } catch (error) {
      console.error('Error during face registration:', error);
      setAlertMessage({ type: 'error', text: 'Terjadi kesalahan. Silakan coba lagi.' });
    } finally {
      setIsCapturing(false);
    }
  };

  // ========================================================================
  // Registered Faces State & Logic
  // ========================================================================
  const [knownFaces, setKnownFaces] = useState([]);
  const [facesLoading, setFacesLoading] = useState(true);
  const [facesError, setFacesError] = useState(null);

  const fetchKnownFaces = async () => {
    setFacesLoading(true);
    setFacesError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/get-known-faces`);
      if (!response.ok) {
        throw new Error('Failed to fetch known faces. Please check your backend connection.');
      }
      const data = await response.json();
      setKnownFaces(data);
    } catch (err) {
      setFacesError(err.message);
    } finally {
      setFacesLoading(false);
    }
  };

  useEffect(() => {
    if (activeView === 'view') {
      fetchKnownFaces();
    }
  }, [activeView]);

  // ========================================================================
  // CCTV State & Logic
  // ========================================================================
  const [isCCTVActive, setIsCCTVActive] = useState(false);
  const cctvWebcamRef = useRef(null);
  
  const handleStartCCTV = () => {
    setIsCCTVActive(true);
    setMessage('CCTV aktif. Mendeteksi wajah secara real-time...');
  };

  const handleStopCCTV = () => {
    setIsCCTVActive(false);
    setMessage('CCTV tidak aktif.');
  };

  // ========================================================================
  // JSX for different views
  // ========================================================================
  const renderContent = () => {
    switch (activeView) {
      case 'register':
        return (
          <>
            <h1 className="text-3xl font-bold mb-6">Pendaftaran Wajah Siswa</h1>
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1 relative border rounded-xl overflow-hidden shadow-lg aspect-video">
                <Webcam
                  ref={webcamRef}
                  audio={false}
                  mirrored={true}
                  videoConstraints={{ width: 640, height: 480, facingMode: 'user' }}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 flex flex-col gap-4">
                <input
                  type="text"
                  placeholder="Masukkan Nama Siswa"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 transition"
                  disabled={isCapturing}
                />
                <button
                  onClick={handleCaptureAndRegister}
                  disabled={isCapturing || !modelsLoaded || !studentName}
                  className={`w-full py-3 rounded-xl text-white font-semibold transition-colors duration-200 ${
                    isCapturing ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  {isCapturing ? 'Merekam...' : 'Daftarkan Wajah'}
                </button>
                <div className="p-4 bg-gray-100 rounded-xl">
                  <p className="text-sm text-gray-700">{message}</p>
                </div>
              </div>
            </div>
          </>
        );

      case 'view':
        return (
          <>
            <h1 className="text-3xl font-bold mb-6">Daftar Wajah Terdaftar</h1>
            <div className="bg-white p-6 rounded-xl shadow-md">
              {facesLoading && <p className="text-center text-gray-500">Memuat data wajah...</p>}
              {facesError && <p className="text-center text-red-500">Error: {facesError}</p>}
              {!facesLoading && !facesError && (
                <>
                  {knownFaces.length === 0 ? (
                    <p className="text-gray-500">Belum ada wajah yang terdaftar.</p>
                  ) : (
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama Siswa</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Deskriptor Wajah</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {knownFaces.map((face) => (
                          <tr key={face.name}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{face.name}</td>
                            <td className="px-6 py-4 truncate text-sm text-gray-500 max-w-xs">{face.descriptor.join(', ').substring(0, 100)}...</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </>
              )}
            </div>
          </>
        );

      case 'cctv':
        return (
          <>
            <h1 className="text-3xl font-bold mb-6">CCTV Admin: Absensi Real-time</h1>
            <div className="flex flex-col md:flex-row gap-6 items-center">
              <div className="flex-1 relative border rounded-xl overflow-hidden shadow-lg aspect-video">
                <Webcam
                  ref={cctvWebcamRef}
                  audio={false}
                  mirrored={true}
                  videoConstraints={{ width: 640, height: 480, facingMode: 'user' }}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 flex flex-col gap-4">
                <p className="text-sm text-gray-700">{message}</p>
                {isCCTVActive ? (
                  <button
                    onClick={handleStopCCTV}
                    className="w-full py-3 rounded-xl text-white font-semibold transition-colors duration-200 bg-red-600 hover:bg-red-700"
                  >
                    Stop CCTV
                  </button>
                ) : (
                  <button
                    onClick={handleStartCCTV}
                    className="w-full py-3 rounded-xl text-white font-semibold transition-colors duration-200 bg-green-600 hover:bg-green-700"
                  >
                    Mulai Absensi Real-time
                  </button>
                )}
              </div>
            </div>
          </>
        );

      default:
        return null;
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Dashboard Absensi</h1>
      
      {/* Navigation for different views */}
      <div className="flex space-x-4 mb-6">
        <button
          onClick={() => setActiveView('register')}
          className={`py-2 px-4 rounded-xl font-medium transition-colors ${activeView === 'register' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
        >
          Pendaftaran Wajah
        </button>
        <button
          onClick={() => setActiveView('view')}
          className={`py-2 px-4 rounded-xl font-medium transition-colors ${activeView === 'view' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
        >
          Daftar Wajah Terdaftar
        </button>
        <button
          onClick={() => setActiveView('cctv')}
          className={`py-2 px-4 rounded-xl font-medium transition-colors ${activeView === 'cctv' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
        >
          Absensi Real-time (CCTV)
        </button>
      </div>
      
      {/* Main content area based on activeView */}
      {alertMessage.text && (
        <div className={`p-4 mb-4 rounded-xl ${alertMessage.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {alertMessage.text}
        </div>
      )}

      {renderContent()}

    </div>
  );
};

export default AdminAttendancePage;
