require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const os = require('os'); 

// --- Fungsi Utilitas ---
/**
 * Mendapatkan alamat IP lokal IPv4 non-internal, memprioritaskan 192.168.x.x.
 * @returns {string | null} Alamat IP lokal atau null jika tidak ditemukan.
 */
function getLocalIpAddress() {
    const interfaces = os.networkInterfaces();
    let firstFoundIp = null; 

    for (const name in interfaces) {
        for (const iface of interfaces[name]) {
            if (iface.family === 'IPv4' && !iface.internal) {
                const ip = iface.address;

                // PRIORITAS TINGGI: Langsung gunakan alamat 192.168.x.x
                if (ip.startsWith('192.168.')) {
                    return ip; 
                }
                
                // Simpan IP lain sebagai fallback
                if (!firstFoundIp) {
                    firstFoundIp = ip;
                }
            }
        }
    }
    return firstFoundIp; 
}
// --- Akhir Fungsi Utilitas ---

const app = express();
const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || '0.0.0.0'; 
const MONGODB_URI = process.env.MONGODB_URI;

// Daftar origin yang diizinkan (Base)
const allowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000', 
];

// Otomatis Deteksi dan Tambahkan IP Lokal Saat Ini
const FE_PORT = 3000; 
const BE_PORT = PORT; // Menggunakan port backend 5000

const currentLocalIp = getLocalIpAddress();

if (currentLocalIp) {
    // 1. Tambahkan Origin Frontend (port 3000)
    const feOriginHttp = `http://${currentLocalIp}:${FE_PORT}`;
    const feOriginHttps = `https://${currentLocalIp}:${FE_PORT}`;

    // 2. Tambahkan Origin Backend (port 5000) untuk pengujian langsung
    const beOriginHttp = `http://${currentLocalIp}:${BE_PORT}`;
    const beOriginHttps = `https://${currentLocalIp}:${BE_PORT}`;

    [feOriginHttp, feOriginHttps, beOriginHttp, beOriginHttps].forEach(origin => {
        if (!allowedOrigins.includes(origin)) {
            allowedOrigins.push(origin);
        }
    });

    console.log(`[CORS] Ditambahkan origin IP lokal dinamis:`);
    console.log(` - Frontend Origin: ${feOriginHttp}`);
    console.log(` - Backend Origin (Self-Access): ${beOriginHttp}`);

} else {
    console.warn("[CORS] Peringatan: Tidak dapat menentukan alamat IP lokal untuk ditambahkan ke allowedOrigins.");
}

// --- Middleware ---
app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) === -1) {
      const msg = `The CORS policy for this site does not allow access from the specified Origin: ${origin}`;
      return callback(new Error(msg), false);
    }
    return callback(null, true);
  },
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

// --- Koneksi ke Database MongoDB ---
mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ Terhubung ke MongoDB!'))
  .catch(err => console.error('❌ Gagal terhubung ke MongoDB:', err));

// --- Impor Rute ---
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const courseRoutes = require('./routes/courseRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const faceAttendance = require('./routes/faceAttendance');
const forumRoutes = require('./routes/forumRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');

// --- Rute ---
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/users', userRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/forum', forumRoutes);
app.use('/api/face', faceAttendance);

// --- Mulai Server ---
app.listen(PORT, HOST, () => {
  console.log(`\n🎉 Server Berjalan!`);
  console.log(`Server dapat diakses di: http://${HOST}:${PORT}`);
  if (currentLocalIp) {
      console.log(`Akses dari Jaringan Lokal (Ponsel/Perangkat Lain): http://${currentLocalIp}:${PORT}`);
  }
});