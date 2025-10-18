import React, { useRef, useEffect, useState } from 'react';
import Webcam from 'react-webcam';
import * as faceapi from 'face-api.js';

const LiveCameraFeed = () => {
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const isMounted = useRef(true);
  const videoReady = useRef(false);

  // useEffect untuk memuat model deteksi wajah dan mengatur loop utama
  useEffect(() => {
    isMounted.current = true;
    let animationFrameId;

    const loadModels = async () => {
      const MODEL_URL = '/models';
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL)
        ]);
        if (isMounted.current) {
          setModelsLoaded(true);
          console.log('Face detection models loaded successfully!');
        }
      } catch (error) {
        console.error('Failed to load models:', error);
      }
    };

    const runDetection = async () => {
      // Pastikan komponen masih terpasang dan model sudah dimuat
      if (!isMounted.current || !modelsLoaded) {
        return;
      }

      const video = webcamRef.current?.video;
      const canvas = canvasRef.current;
      
      // Pastikan video dan kanvas tersedia
      if (!video || !canvas) {
        return;
      }
      
      // Periksa apakah video memiliki dimensi yang valid
      if (video.videoWidth > 0 && video.videoHeight > 0) {
        const displaySize = { width: video.videoWidth, height: video.videoHeight };
        faceapi.matchDimensions(canvas, displaySize);

        const detections = await faceapi.detectAllFaces(video, new faceapi.TinyFaceDetectorOptions()).withFaceLandmarks().withFaceExpressions();
        const resizedDetections = faceapi.resizeResults(detections, displaySize);
        
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, displaySize.width, displaySize.height);
          faceapi.draw.drawDetections(canvas, resizedDetections);
          faceapi.draw.drawFaceExpressions(canvas, resizedDetections);
        }
      }

      // Lanjutkan loop deteksi
      animationFrameId = requestAnimationFrame(runDetection);
    };

    // Mulai memuat model
    loadModels();

    // Fungsi pembersihan (cleanup function)
    return () => {
      isMounted.current = false;
      cancelAnimationFrame(animationFrameId);
      console.log('LiveCameraFeed component unmounted. Detection stopped.');
    };
  }, [modelsLoaded]);

  if (!modelsLoaded) {
    return <div>Memuat model deteksi wajah...</div>;
  }

  return (
    <div style={{ position: 'relative', width: '640px', height: '480px' }}>
      <Webcam
        ref={webcamRef}
        audio={false}
        mirrored={true}
        videoConstraints={{
          width: 640,
          height: 480,
          facingMode: 'user'
        }}
        // Event onPlay tidak lagi diperlukan karena logika deteksi dimulai di useEffect
        style={{ position: 'absolute', zIndex: 1 }}
      />
      <canvas
        ref={canvasRef}
        style={{ position: 'absolute', zIndex: 2 }}
      />
    </div>
  );
};

export default LiveCameraFeed;
