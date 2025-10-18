import React, { useRef, useEffect, useState } from 'react';
import Webcam from 'react-webcam';
import * as faceapi from 'face-api.js';

const API_BASE_URL = 'http://localhost:5000/api/attendance';

const RegisterFacePage = () => {
  const webcamRef = useRef(null);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [studentName, setStudentName] = useState('');
  const [isCapturing, setIsCapturing] = useState(false);
  const [message, setMessage] = useState('Memuat model deteksi wajah...');
  const isMounted = useRef(true);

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
      alert('Nama siswa harus diisi.');
      return;
    }
    if (!modelsLoaded) {
      alert('Model belum siap.');
      return;
    }

    setIsCapturing(true);
    setMessage('Menganalisis wajah...');
    
    try {
      const video = webcamRef.current.video;
      const detections = await faceapi.detectSingleFace(video, new faceapi.TinyFaceDetectorOptions()).withFaceLandmarks().withFaceDescriptor();

      if (!detections) {
        setMessage('Wajah tidak terdeteksi. Pastikan wajah terlihat jelas di kamera.');
        setIsCapturing(false);
        return;
      }

      // Kirim data wajah ke backend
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
      } else {
        const errorData = await response.json();
        setMessage(`Gagal mendaftarkan wajah: ${errorData.message}`);
      }
    } catch (error) {
      console.error('Error during face registration:', error);
      setMessage('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setIsCapturing(false);
    }
  };

  return (
    <div className="p-6">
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
    </div>
  );
};

export default RegisterFacePage;
