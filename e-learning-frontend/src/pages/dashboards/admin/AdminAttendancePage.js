import React, { useRef, useEffect, useState } from 'react';
import Webcam from 'react-webcam';
import * as faceapi from 'face-api.js';
import { FaExclamationTriangle, FaCheckCircle, FaTrashAlt, FaEdit } from 'react-icons/fa';

// The API base URL. Replace this with your actual backend endpoint.
const API_BASE_URL = 'http://localhost:5000/api/attendance';
const USER_API_URL = 'http://localhost:5000/api/users'; // New API endpoint for users

const CheckCircleIcon = () => (
  <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 512 512" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
    <path d="M504 256c0 137-111 248-248 248S8 393 8 256 119 8 256 8s248 111 248 248zM227.3 365.7l-88.5-88.5c-4.7-4.7-4.7-12.3 0-17l8.5-8.5c4.7-4.7 12.3-4.7 17 0l67.5 67.5 137.5-137.5c4.7-4.7 12.3-4.7 17 0l8.5 8.5c4.7 4.7 4.7 12.3 0 17l-156.5 156.5c-4.7 4.7-12.3 4.7-17 0z"></path>
  </svg>
);

const ExclamationTriangleIcon = () => (
  <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 576 512" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
    <path d="M569.517 440.013C587.975 472.247 564.818 512 527.973 512H48.027C11.181 512-11.974 472.244 6.487 440.013L246.487 56.013C264.935 23.784 311.064 23.789 329.513 56.013L569.517 440.013zM288 354a24 24 0 1 0 0 48 24 24 0 1 0 0-48zm-16-103.496V120h32v130.504L288 332l-16-81.496z"></path>
  </svg>
);

const TrashAltIcon = () => (
  <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 448 512" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
    <path d="M32 464a48 48 0 0 0 48 48h288a48 48 0 0 0 48-48V128H32zm272-256a16 16 0 0 1 32 0v224a16 16 0 0 1-32 0zm-96 0a16 16 0 0 1 32 0v224a16 16 0 0 1-32 0zm-96 0a16 16 0 0 1 32 0v224a16 16 0 0 1-32 0zM432 32H312l-9.4-18.7A24 24 0 0 0 281.1 0H166.8a24 24 0 0 0-21.9 13.3L136 32H16A16 16 0 0 0 0 48v32a16 16 0 0 0 16 16h416a16 16 0 0 0 16-16V48a16 16 0 0 0-16-16z"></path>
  </svg>
);

const EditIcon = () => (
  <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 576 512" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
    <path d="M402.6 83.2l90.2 90.2c3.8 3.8 3.8 10.1 0 14L288 448l-9.6 1.9c-4.2.8-8.7-1.3-11.4-4.8L10.3 283.4c-3.6-4.6-2.5-11.2 2.1-14.8l105.7-89.9c4.8-4.1 11.4-3.8 15.6.8L288 348.6l114.6-114.6c3.8-3.8 3.8-10.1 0-14zM294.4 336L98.6 139.7 2.1 270.8c-2.4 2.1-3.1 5.3-1.8 8.4l112.9 220.6c1.3 3.1 4.5 5.3 7.9 5.3H564.9c3.4 0 6.6-2.2 7.9-5.3l113-220.6c1.3-3.1.6-6.3-1.8-8.4L424.3 139.7 294.4 336z"></path>
  </svg>
);


const AdminAttendancePage = () => {
  const [activeView, setActiveView] = useState('register');
  const [alertMessage, setAlertMessage] = useState({ type: '', text: '' });
  const clearAlert = () => setAlertMessage({ type: '', text: '' });
  
  const webcamRef = useRef(null);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [studentEmail, setStudentEmail] = useState('');
  const [isCapturing, setIsCapturing] = useState(false);
  const [message, setMessage] = useState('Memuat model deteksi wajah...');
  const isMounted = useRef(true);

  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(true);
  const [studentsError, setStudentsError] = useState(null);

  const fetchStudents = async () => {
    setStudentsLoading(true);
    setStudentsError(null);
    try {
      const response = await fetch(`${USER_API_URL}/students`);
      if (!response.ok) {
        throw new Error('Gagal mengambil daftar siswa.');
      }
      const data = await response.json();
      setStudents(data);
    } catch (error) {
      console.error('Failed to fetch students:', error);
      setStudentsError(error.message);
    } finally {
      setStudentsLoading(false);
    }
  };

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
          setMessage('Model berhasil dimuat. Pilih email siswa dan klik "Daftarkan Wajah".');
        }
      } catch (error) {
        console.error('Failed to load models:', error);
        setMessage('Gagal memuat model. Silakan periksa koneksi internet Anda.');
      }
    };
    loadModels();
    fetchStudents();
    return () => {
      isMounted.current = false;
    };
  }, []);

  const handleCaptureAndRegister = async () => {
    if (!studentEmail) {
      setAlertMessage({ type: 'error', text: 'Silakan pilih email siswa.' });
      return;
    }
    const selectedStudent = students.find(s => s.email === studentEmail);
    if (!selectedStudent) {
      setAlertMessage({ type: 'error', text: 'Email siswa tidak valid.' });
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
          name: selectedStudent.name,
          email: selectedStudent.email,
          descriptor: Array.from(detections.descriptor),
        }),
      });

      if (response.ok) {
        setMessage(`Wajah ${selectedStudent.name} berhasil didaftarkan!`);
        setStudentEmail('');
        setAlertMessage({ type: 'success', text: `Wajah ${selectedStudent.name} berhasil didaftarkan!` });
        fetchKnownFaces(); // Refresh the list of known faces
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

  const handleDeleteFace = async (email) => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus wajah untuk ${email}?`)) {
      try {
        const response = await fetch(`${API_BASE_URL}/delete-face/${email}`, {
          method: 'DELETE',
        });
        if (!response.ok) {
          throw new Error('Gagal menghapus data wajah.');
        }
        setAlertMessage({ type: 'success', text: `Data wajah untuk ${email} berhasil dihapus!` });
        fetchKnownFaces(); // Refresh the list
      } catch (error) {
        setAlertMessage({ type: 'error', text: `Gagal menghapus data wajah: ${error.message}` });
      }
    }
  };

  const handleUpdateFace = (email) => {
    setAlertMessage({ type: 'info', text: `Fungsionalitas update untuk ${email} belum diimplementasikan sepenuhnya. ` });
  };


  useEffect(() => {
    if (activeView === 'view') {
      fetchKnownFaces();
    }
  }, [activeView]);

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
                {studentsLoading ? (
                  <div className="w-full p-3 border rounded-xl bg-gray-100 text-gray-500">Memuat daftar siswa...</div>
                ) : students.length === 0 ? (
                  <div className="w-full p-3 border rounded-xl bg-yellow-100 text-yellow-800">Tidak ada siswa yang ditemukan.</div>
                ) : (
                  <select
                    value={studentEmail}
                    onChange={(e) => setStudentEmail(e.target.value)}
                    className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 transition"
                    disabled={isCapturing}
                  >
                    <option value="" disabled>Pilih Email Siswa</option>
                    {students.map(student => (
                      <option key={student.email} value={student.email}>
                        {student.email} ({student.name})
                      </option>
                    ))}
                  </select>
                )}
                <button
                  onClick={handleCaptureAndRegister}
                  disabled={isCapturing || !modelsLoaded || !studentEmail}
                  className={`w-full py-3 rounded-xl text-white font-semibold transition-colors duration-200 ${
                    isCapturing || !studentEmail ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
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
              {facesError && (
                <div className="p-4 mb-4 rounded-xl bg-red-100 text-red-700 flex items-center">
                  <ExclamationTriangleIcon className="w-5 h-5 mr-2" />
                  <span>Error: {facesError}</span>
                </div>
              )}
              {!facesLoading && !facesError && (
                <>
                  {knownFaces.length === 0 ? (
                    <p className="text-gray-500">Belum ada wajah yang terdaftar.</p>
                  ) : (
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama Siswa</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email Siswa</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Deskriptor Wajah</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {knownFaces.map((face) => (
                          <tr key={face.email}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{face.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{face.email}</td>
                            <td className="px-6 py-4 truncate text-sm text-gray-500 max-w-xs">{face.descriptor.join(', ').substring(0, 100)}...</td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <button
                                onClick={() => handleUpdateFace(face.email)}
                                className="text-indigo-600 hover:text-indigo-900 mr-2"
                              >
                                <EditIcon />
                              </button>
                              <button
                                onClick={() => handleDeleteFace(face.email)}
                                className="text-red-600 hover:text-red-900"
                              >
                                <TrashAltIcon />
                              </button>
                            </td>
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
      
      {alertMessage.text && (
        <div className={`p-4 mb-4 rounded-xl ${alertMessage.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          <div className="flex items-center">
            {alertMessage.type === 'error' ? <ExclamationTriangleIcon className="w-5 h-5 mr-2" /> : <CheckCircleIcon className="w-5 h-5 mr-2" />}
            <span>{alertMessage.text}</span>
          </div>
        </div>
      )}

      {renderContent()}

    </div>
  );
};

export default AdminAttendancePage;
