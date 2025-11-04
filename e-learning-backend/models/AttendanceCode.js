const mongoose = require('mongoose');

const AttendanceCodeSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Guru/Admin yang membuat
    // required: true, // (Aktifkan jika 'protect' sudah jalan)
  },
  expiresAt: {
    type: Date,
    required: true,
  },
  // +++ FIELD BARU UNTUK MELACAK PENGGUNA +++
  redeemedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User' // Menghubungkan ke siswa yang telah menggunakan kode
  }]
}, { timestamps: true });

// Buat index agar pencarian kode lebih cepat
AttendanceCodeSchema.index({ code: 1 });

const AttendanceCode = mongoose.model('AttendanceCode', AttendanceCodeSchema);

module.exports = AttendanceCode;

