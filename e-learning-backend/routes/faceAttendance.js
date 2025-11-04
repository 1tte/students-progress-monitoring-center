const express = require('express');
const router = express.Router();
// Asumsi Mongoose Models tersedia di path '../models/'
const FaceData = require('../models/FaceData');
const Attendance = require('../models/Attendance');
const User = require('../models/User'); 
// Asumsi Logger tersedia di path '../config/logger'
const logger = require('../config/logger'); 

// --- Fungsi Utilitas ---

/**
 * Mendapatkan string tanggal dalam format YYYY-MM-DD
 * @param {Date} date Objek Date
 * @returns {string} String tanggal
 */
const getDateString = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

// --- 1. ENDPOINT REGISTRASI WAJAH ---
// @route POST /api/face/register
// @desc Menyimpan/Memperbarui deskriptor wajah untuk pengguna tertentu
router.post('/register', async (req, res) => {
    const { userId, descriptor } = req.body;
    
    // Validasi data input
    if (!userId || !descriptor || !Array.isArray(descriptor) || descriptor.length !== 128) {
        return res.status(400).json({ message: 'Data yang dikirim tidak valid (Perlu userId dan descriptor 128 angka).' });
    }

    try {
        // 1. Cek keberadaan pengguna
        const user = await User.findById(userId).select('name');
        if (!user) {
            return res.status(404).json({ message: 'Pengguna tidak ditemukan.' });
        }

        // 2. Simpan atau perbarui descriptor wajah
        const faceData = await FaceData.findOneAndUpdate(
            { userId }, // Kunci pencarian
            { descriptor }, // Data yang diperbarui
            { new: true, upsert: true, setDefaultsOnInsert: true } // Opsi: buat jika tidak ada, kembalikan dokumen baru
        );

        logger.info(`Wajah berhasil didaftarkan/diperbarui untuk User ID: ${userId}`);
        res.status(200).json({ 
            message: 'Data wajah berhasil disimpan.',
            name: user.name,
            faceDataId: faceData._id
        });

    } catch (error) {
        logger.error(`Gagal menyimpan data wajah untuk ID ${userId}: ${error.message}`);
        res.status(500).json({ message: 'Gagal menyimpan data wajah.' });
    }
});

// --- 2. ENDPOINT PENGAMBILAN SEMUA DATA WAJAH ---
// @route GET /api/face/all 
// @desc Mengambil semua deskriptor wajah dan ID pengguna (Digunakan oleh frontend FaceMatcher)
router.get('/all', async (req, res) => {
    try {
        // Ambil semua data wajah dan populasi nama pengguna
        const faceData = await FaceData.find({}).populate('userId', 'name').lean();

        const descriptors = faceData.map(data => ({
            userId: data.userId._id, 
            name: data.userId.name, // Penting: Ini menjadi label untuk FaceMatcher
            descriptor: data.descriptor,
        }));

        res.status(200).json(descriptors);
    } catch (error) {
        logger.error(`Gagal mengambil data wajah: ${error.message}`);
        res.status(500).json({ message: 'Gagal mengambil data wajah.' });
    }
});

// --- 3. ENDPOINT HAPUS WAJAH ---
// @route DELETE /api/face/delete/:userId
// @desc Menghapus data wajah berdasarkan ID pengguna
router.delete('/delete/:userId', async (req, res) => {
    const { userId } = req.params;

    try {
        const result = await FaceData.findOneAndDelete({ userId });

        if (!result) {
            return res.status(404).json({ message: 'Data wajah tidak ditemukan untuk pengguna ini.' });
        }

        logger.warn(`Data wajah berhasil dihapus untuk User ID: ${userId}`);
        res.status(200).json({ 
            message: `Data wajah untuk User ID ${userId} berhasil dihapus.`,
            deletedCount: 1 
        });
    } catch (error) {
        logger.error(`Gagal menghapus data wajah untuk ID ${userId}: ${error.message}`);
        res.status(500).json({ message: 'Gagal menghapus data wajah.' });
    }
});

// --- 4. ENDPOINT SCAN KEHADIRAN (CHECKIN) ---
// @route POST /api/face/checkin  <-- CATATAN: Path di sini adalah /checkin, bukan /api/attendance/checkin
// @desc Merekam kehadiran berdasarkan nama pengguna yang terdeteksi
router.post('/checkin', async (req, res) => {
    // Frontend mengirim studentName (label FaceMatcher) dan waktu
    const { studentName, time } = req.body; 
    
    if (!studentName || !time) {
        return res.status(400).json({ message: 'Nama siswa dan Waktu harus disertakan.' });
    }

    try {
        // Cari User ID berdasarkan studentName (Nama yang menjadi label FaceMatcher)
        const user = await User.findOne({ name: studentName }).select('_id name');
        if (!user) {
             return res.status(404).json({ message: `Siswa dengan nama ${studentName} tidak ditemukan.` });
        }
        
        const now = new Date(time);
        const todayDateString = getDateString(now);

        // --- Variabel Wajib Disesuaikan ---
        const defaultCourseId = '60c72b2f9b1e8e0015f8a0a1'; // << GANTI dengan ID Course yang benar
        // --- End Variabel Wajib Disesuaikan ---
        
        // 1. Cek apakah sudah hadir hari ini
        const existingAttendance = await Attendance.findOne({
            student: user._id,
            dateString: todayDateString,
            // course: defaultCourseId, // Nonaktifkan cek course jika tidak perlu spesifik
        });

        if (existingAttendance) {
            return res.status(200).json({
                message: `Kehadiran ${user.name} sudah tercatat hari ini.`,
                status: 'already_present',
            });
        }

        // 2. Rekam kehadiran baru
        const newAttendance = new Attendance({
            student: user._id, 
            course: defaultCourseId, 
            status: 'Hadir', 
            date: now, 
            dateString: todayDateString,
        });

        await newAttendance.save();

        logger.info(`Kehadiran baru dicatat untuk User: ${user.name}`);
        res.status(201).json({
            message: `Kehadiran ${user.name} berhasil dicatat!`,
            status: 'success',
            name: user.name
        });

    } catch (error) {
        logger.error(`Gagal mencatat kehadiran untuk ${studentName}: ${error.message}`);
        if (error.code === 11000) {
             return res.status(409).json({ message: 'Kehadiran sudah tercatat (Conflict).', status: 'already_present' });
        }
        res.status(500).json({ message: 'Gagal mencatat kehadiran.' });
    }
});

module.exports = router;