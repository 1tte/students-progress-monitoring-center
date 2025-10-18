const express = require('express');
const router = express.Router();
const Face = require('../models/Face');
const Attendance = require('../models/Attendance');

// Endpoint untuk mendaftarkan wajah
router.post('/register-face', async (req, res) => {
    const { name, descriptor } = req.body;
    if (!name || !descriptor) {
        return res.status(400).json({ message: 'Nama dan deskriptor wajah diperlukan.' });
    }

    try {
        const existingFace = await Face.findOne({ name });
        if (existingFace) {
            return res.status(409).json({ message: 'Nama sudah terdaftar.' });
        }

        const newFace = await Face.create({ name, descriptor });
        res.status(201).json({ message: 'Wajah berhasil didaftarkan.', face: newFace });
    } catch (error) {
        console.error('Error saat mendaftarkan wajah:', error);
        res.status(500).json({ message: 'Terjadi kesalahan server.' });
    }
});

// Endpoint untuk mendapatkan wajah yang terdaftar
router.get('/get-known-faces', async (req, res) => {
    try {
        const facesData = await Face.find({}, 'name descriptor');
        res.json(facesData);
    } catch (error) {
        console.error('Error saat membaca database wajah:', error);
        res.status(500).json({ message: 'Terjadi kesalahan server.' });
    }
});

// Endpoint untuk mencatat absensi
router.post('/log-attendance', async (req, res) => {
    const { name, timestamp } = req.body;
    if (!name || !timestamp) {
        return res.status(400).json({ message: 'Nama dan timestamp diperlukan.' });
    }

    const today = new Date(timestamp).toISOString().split('T')[0];

    try {
        const alreadyAttended = await Attendance.findOne({ name, date: today });
        if (alreadyAttended) {
            return res.status(200).json({ message: 'Absensi sudah dicatat sebelumnya.' });
        }

        const newAttendance = await Attendance.create({ name, date: today, timestamp });
        res.status(201).json({ message: 'Absensi berhasil dicatat.', attendance: newAttendance });
    } catch (error) {
        console.error('Error saat mencatat absensi:', error);
        res.status(500).json({ message: 'Terjadi kesalahan server.' });
    }
});

module.exports = router;
