require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

// Middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

// Koneksi ke Database MongoDB
mongoose.connect(MONGODB_URI)
  .then(() => console.log('Terhubung ke MongoDB!'))
  .catch(err => console.error('Gagal terhubung ke MongoDB:', err));

// Impor Rute dari folder 'src' (atau root Anda)
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const courseRoutes = require('./routes/courseRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const faceAttendance = require('./routes/faceAttendance.js');
const forumRoutes = require('./routes/forumRoutes'); // <-- IMPOR BARU

// Rute
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/users', userRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/attendance', faceAttendance);
app.use('/api/forum', forumRoutes); // <-- GUNAKAN RUTE BARU

// Mulai server
app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});