const Attendance = require('../models/Attendance');
const User = require('../models/User');
const Course = require('../models/Course');
const AttendanceCode = require('../models/AttendanceCode');
const mongoose = require('mongoose'); // DIPERLUKAN UNTUK VALIDASI

// Helper untuk format tanggal YYYY-MM-DD
const getLocalDateString = (date) => {
  const d = new Date(date);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().split('T')[0];
};

const STATUS_OPTIONS = ['Hadir', 'Izin', 'Sakit', 'Alpa'];

// --- FUNGSI CRUD ABSENSI MANUAL ---
exports.markAttendance = async (req, res) => {
  const { studentId, status, date } = req.body;
  const recordedById = req.user ? req.user._id : null; 

  if (!studentId || !status || !date) {
    return res.status(400).json({ message: 'studentId, status, dan date harus diisi' });
  }
  
  // [PERBAIKAN] Validasi ObjectId
  if (!mongoose.Types.ObjectId.isValid(studentId)) {
    return res.status(400).json({ message: 'Format studentId tidak valid' });
  }

  try {
    const student = await User.findById(studentId);
    if (!student || student.role !== 'siswa') {
      return res.status(404).json({ message: 'Siswa tidak ditemukan' });
    }

    const entryDate = new Date(date);
    const dateString = getLocalDateString(entryDate);

    const attendanceRecord = await Attendance.findOneAndUpdate(
      { student: studentId, dateString: dateString },
      {
        student: studentId,
        status: status,
        date: entryDate,
        dateString: dateString,
        recordedBy: recordedById
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(201).json({
      message: 'Absensi berhasil dicatat/diperbarui',
      data: attendanceRecord
    });

  } catch (error) {
    console.error('Error saat mencatat absensi:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getAttendanceRecords = async (req, res) => {
  try {
    const { studentId, dateString, month, status } = req.query;
    let query = {};
    if (studentId) {
      if (!mongoose.Types.ObjectId.isValid(studentId)) {
        return res.status(400).json({ message: 'Format studentId tidak valid' });
      }
      query.student = studentId;
    }
    if (status) query.status = status;
    if (dateString) {
      query.dateString = dateString;
    } else if (month) {
      query.dateString = { $regex: `^${month}` };
    }

    const records = await Attendance.find(query)
      .populate('student', 'name email')
      .populate('course', 'title')
      .populate('recordedBy', 'name')
      .sort({ date: -1 });

    res.status(200).json(records);
  } catch (error) {
    console.error('Error saat mengambil log absensi:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.updateAttendanceRecord = async (req, res) => {
  // [PERBAIKAN] Validasi ObjectId
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: 'Format ID catatan tidak valid' });
  }
  try {
    const { status } = req.body;
    if (!status || !STATUS_OPTIONS.includes(status)) {
      return res.status(400).json({ message: 'Status tidak valid' });
    }
    const record = await Attendance.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ message: 'Catatan absensi tidak ditemukan' });
    }
    record.status = status;
    if (req.user) record.recordedBy = req.user._id;
    const updatedRecord = await record.save();
    res.status(200).json({
      message: 'Status absensi berhasil diperbarui',
      data: updatedRecord
    });
  } catch (error) {
    console.error('Error saat memperbarui absensi:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.deleteAttendanceRecord = async (req, res) => {
  // [PERBAIKAN] Validasi ObjectId
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: 'Format ID catatan tidak valid' });
  }
  try {
    const record = await Attendance.findByIdAndDelete(req.params.id);
    if (!record) {
      return res.status(404).json({ message: 'Catatan absensi tidak ditemukan' });
    }
    res.status(200).json({ message: 'Catatan absensi berhasil dihapus' });
  } catch (error) {
    console.error('Error saat menghapus absensi:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// --- FUNGSI CRUD KODE ABSENSI ---
exports.generateAttendanceCode = async (req, res) => {
  const { courseId, expiresMinutes } = req.body;
  const createdById = req.user ? req.user._id : null;

  if (!courseId || !expiresMinutes) {
    return res.status(400).json({ message: 'Course ID dan Waktu Kedaluwarsa harus diisi' });
  }
  // [PERBAIKAN] Validasi ObjectId
  if (!mongoose.Types.ObjectId.isValid(courseId)) {
    return res.status(400).json({ message: 'Format courseId tidak valid' });
  }
  try {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    const expiresAt = new Date(Date.now() + expiresMinutes * 60000);
    const newCode = new AttendanceCode({
      code,
      course: courseId,
      expiresAt,
      createdBy: createdById,
    });
    await newCode.save();
    res.status(201).json({
      message: `Kode ${code} berhasil dibuat`,
      code: newCode.code,
      expiresAt: newCode.expiresAt
    });
  } catch (error) {
    console.error('Error saat membuat kode absensi:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getCodeLog = async (req, res) => {
  try {
    const codes = await AttendanceCode.find()
      .populate('course', 'title')
      .populate('createdBy', 'name')
      .populate('redeemedBy', 'name email')
      .sort({ createdAt: -1 });
    res.status(200).json(codes);
  } catch (error) {
    console.error('Error mengambil log kode:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getCodeById = async (req, res) => {
  // [PERBAIKAN] Validasi ObjectId
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: 'Format ID kode tidak valid' });
  }
  try {
    const code = await AttendanceCode.findById(req.params.id)
      .populate('course', 'title');
    
    if (!code) {
      return res.status(404).json({ message: 'Kode tidak ditemukan' });
    }
    res.status(200).json(code);
  } catch (error) {
    console.error('Error mengambil detail kode:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.updateCode = async (req, res) => {
  // [PERBAIKAN] Validasi ObjectId
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: 'Format ID kode tidak valid' });
  }
  try {
    const { expiresAt } = req.body;

    if (!expiresAt) {
      return res.status(400).json({ message: 'Waktu kedaluwarsa baru (expiresAt) harus diisi' });
    }
    
    const newExpiresAt = new Date(expiresAt);
    if (isNaN(newExpiresAt.getTime())) {
      return res.status(400).json({ message: 'Format tanggal expiresAt tidak valid' });
    }
    
    if (newExpiresAt < new Date()) {
       return res.status(400).json({ message: 'Waktu kedaluwarsa baru tidak boleh di masa lalu' });
    }

    const updatedCode = await AttendanceCode.findByIdAndUpdate(
      req.params.id,
      { expiresAt: newExpiresAt },
      { new: true, runValidators: true }
    );

    if (!updatedCode) {
      return res.status(404).json({ message: 'Kode tidak ditemukan' });
    }
    
    res.status(200).json({
      message: `Durasi kode ${updatedCode.code} berhasil diperpanjang`,
      data: updatedCode
    });
  } catch (error) {
    console.error('Error update kode:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.deleteCode = async (req, res) => {
  // [PERBAIKAN] Validasi ObjectId
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: 'Format ID kode tidak valid' });
  }
  try {
    const code = await AttendanceCode.findByIdAndDelete(req.params.id);
    if (!code) {
      return res.status(404).json({ message: 'Kode tidak ditemukan' });
    }
    res.status(200).json({ message: `Kode ${code.code} berhasil dihapus` });
  } catch (error) {
    console.error('Error menghapus kode:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.expireCode = async (req, res) => {
  // [PERBAIKAN] Validasi ObjectId
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: 'Format ID kode tidak valid' });
  }
  try {
    const code = await AttendanceCode.findById(req.params.id);
    if (!code) {
      return res.status(404).json({ message: 'Kode tidak ditemukan' });
    }

    code.expiresAt = new Date();
    await code.save();
    
    res.status(200).json({ message: `Kode ${code.code} berhasil dihentikan.` });
  } catch (error) {
    console.error('Error menghentikan kode:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// --- FUNGSI UNTUK SISWA ---

// =================================================================
// INI ADALAH FUNGSI YANG DIPERBAIKI PENYEBAB ERROR 500
// =================================================================
exports.getMyAttendance = async (req, res) => {
  try {
    let studentId;
    
    if (req.user) {
      // [PERBAIKAN] Cek apakah req.user._id ada.
      // Seringkali propertinya 'id' (tanpa '_') tergantung middleware auth Anda.
      studentId = req.user._id || req.user.id; 

      if (!studentId) {
        // Jika req.user ada tapi tidak ada ID, ini masalah token/auth.
        console.error('Error di getMyAttendance: req.user ada tapi tidak memiliki properti _id atau id.', req.user);
        return res.status(401).json({ 
          message: 'Token autentikasi tidak valid atau tidak memuat user ID.' 
        });
      }
    } else {
      // Jika tanpa auth, gunakan query parameter
      studentId = req.query.studentId;
      if (!studentId) {
        return res.status(400).json({ 
          message: 'studentId harus diisi sebagai query parameter atau user harus login' 
        });
      }
    }

    // [PERBAIKAN] Tambahkan validasi format ObjectId SEBELUM query ke DB
    // Ini mencegah CastError yang menyebabkan error 500
    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({ message: 'Format studentId tidak valid' });
    }

    // Validasi student
    const student = await User.findById(studentId);
    if (!student || student.role !== 'siswa') {
      return res.status(404).json({ message: 'Siswa tidak ditemukan' });
    }

    const records = await Attendance.find({ student: studentId })
      .populate('course', 'title')
      .populate('recordedBy', 'name')
      .sort({ date: -1 });

    res.status(200).json(records);
  } catch (error) {
    // Blok catch ini sekarang hanya akan menangani error tak terduga,
    // bukan CastError yang sudah kita tangani.
    console.error('Error mengambil riwayat absensi siswa:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.redeemAttendanceCode = async (req, res) => {
  try {
    const { code, studentId } = req.body; // studentId dari body
    
    let actualStudentId;
    
    if (req.user) {
      // [PERBAIKAN] Terapkan logika yang sama seperti di getMyAttendance
      actualStudentId = req.user._id || req.user.id;
    } else {
      actualStudentId = studentId;
    }
    
    if (!actualStudentId) {
      return res.status(400).json({ 
        message: 'studentId harus diisi atau user harus login' 
      });
    }

    // [PERBAIKAN] Tambahkan validasi format ObjectId
    if (!mongoose.Types.ObjectId.isValid(actualStudentId)) {
      return res.status(400).json({ message: 'Format studentId tidak valid' });
    }

    if (!code) {
      return res.status(400).json({ message: 'Kode harus diisi' });
  _ }

    // Validasi student
    const student = await User.findById(actualStudentId);
    if (!student || student.role !== 'siswa') {
      return res.status(404).json({ message: 'Siswa tidak ditemukan' });
    }

    const attendanceCode = await AttendanceCode.findOne({ 
      code: code.toUpperCase() 
    });

    if (!attendanceCode) {
      return res.status(404).json({ message: 'Kode absensi tidak valid' });
    }
    
    if (new Date() > attendanceCode.expiresAt) {
      return res.status(400).json({ message: 'Kode absensi sudah kedaluwarsa' });
    }
    
    // Cek apakah siswa sudah redeem
    if (attendanceCode.redeemedBy.includes(actualStudentId)) {
      return res.status(400).json({ message: 'Anda sudah menggunakan kode ini' });
    }

    const dateString = getLocalDateString(new Date());

    // Cek apakah siswa sudah absen manual hari itu
    const existingRecord = await Attendance.findOne({ 
      student: actualStudentId, 
      dateString: dateString 
    });
    
    if (existingRecord) {
      if (existingRecord.status === 'Hadir') {
        return res.status(400).json({ message: 'Anda sudah tercatat Hadir hari ini.' });
      }
      
      // Update status menjadi Hadir
      existingRecord.status = 'Hadir';
      existingRecord.course = attendanceCode.course;
      existingRecord.recordedBy = attendanceCode.createdBy;
      existingRecord.usedCode = attendanceCode.code;
      await existingRecord.save();
      
      // Catat di AttendanceCode
      attendanceCode.redeemedBy.push(actualStudentId);
      await attendanceCode.save();
      
      return res.status(200).json({
        message: 'Absensi Anda berhasil diperbarui menjadi Hadir!',
        data: existingRecord
      });
    }

    // Buat data absensi baru
    const attendanceRecord = await Attendance.create({
      student: actualStudentId,
      status: 'Hadir',
      date: new Date(),
      dateString: dateString,
      course: attendanceCode.course,
      recordedBy: attendanceCode.createdBy,
      usedCode: attendanceCode.code
    });
    
    attendanceCode.redeemedBy.push(actualStudentId);
    await attendanceCode.save();

    res.status(201).json({
      message: 'Absensi berhasil dicatat!',
      data: attendanceRecord
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Anda sudah tercatat absen hari ini.' });
    }
    console.error('Error saat redeem kode:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getAttendanceUsageByCode = async (req, res) => {
  const { code } = req.query;
  if (!code) {
    return res.status(400).json({ message: 'Parameter query "code" harus diisi' });
  }
  
  try {
    const codeDoc = await AttendanceCode.findOne({ code: code.toUpperCase() })
      .populate('redeemedBy', 'name email');
      
    if (!codeDoc) {
      return res.status(404).json({ message: 'Kode tidak ditemukan' });
    }
      
    res.status(200).json(codeDoc.redeemedBy);
    
  } catch (error) {
    console.error('Error mengambil pengguna kode:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};
