const express = require('express');
const router = express.Router(); // <- Pastikan ini dari express
const { protect } = require('../middlewares/authMiddleware');

// Impor controller functions
const attendanceController = require('../controllers/attendanceController');

// Rute untuk CRUD manual
router.route('/')
  .post(attendanceController.markAttendance)
  .get(attendanceController.getAttendanceRecords);

router.route('/:id')
  .put(attendanceController.updateAttendanceRecord)
  .delete(attendanceController.deleteAttendanceRecord);

// Rute untuk siswa
router.get('/my', protect, attendanceController.getMyAttendance);
router.post('/redeem-code', attendanceController.redeemAttendanceCode);

// Rute untuk Generate Kode
router.post('/generate-code', attendanceController.generateAttendanceCode);

// --- RUTE MANAJEMEN KODE ---
router.get('/codes', attendanceController.getCodeLog);
router.get('/codes/:id', attendanceController.getCodeById);
router.put('/codes/:id', attendanceController.updateCode);
router.delete('/codes/:id', attendanceController.deleteCode);
router.put('/codes/:id/expire', attendanceController.expireCode);
router.get('/code-usage', attendanceController.getAttendanceUsageByCode);

module.exports = router;