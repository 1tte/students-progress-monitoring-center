const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Terhubung ke model User Anda
    required: true,
  },
  status: {
    type: String,
    enum: ['Hadir', 'Izin', 'Sakit', 'Alpa'], // Status yang diizinkan
    required: true,
  },
  
  // +++ TAMBAHKAN FIELD INI +++
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course', // Terhubung ke model Course Anda
    required: false, // Tidak wajib, karena input manual mungkin tidak ada course
  },
  // +++++++++++++++++++++++++++

  date: {
    type: Date,
    default: Date.now,
    required: true,
  },
  dateString: {
    type: String,
    required: true,
  },
  recordedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Admin/Guru yang mencatat
  },
}, { timestamps: true });

// Ini adalah kunci utama.
// Mencegah satu siswa (student) memiliki dua data di tanggal (dateString) yang sama.
AttendanceSchema.index({ student: 1, dateString: 1 }, { unique: true });

const Attendance = mongoose.model('Attendance', AttendanceSchema);

module.exports = Attendance;

