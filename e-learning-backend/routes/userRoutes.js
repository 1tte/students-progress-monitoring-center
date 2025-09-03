const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect, restrictTo } = require('../middlewares/authMiddleware');
const logger = require('../config/logger');
const Course = require('../models/Course');

// @route   GET /api/users
// @desc    Get all users (READ)
// @access  Private (Admin only)
router.get('/', protect, restrictTo(['admin']), async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    logger.info(`Admin berhasil mengambil daftar pengguna. Total: ${users.length}`);
    res.status(200).json(users);
  } catch (error) {
    logger.error(`Error saat mengambil daftar pengguna: ${error.message}`);
    res.status(500).json({ message: 'Gagal mengambil daftar pengguna' });
  }
});

// @route   POST /api/users
// @desc    Create a new user (CREATE)
// @access  Private (Admin only)
router.post('/', protect, restrictTo(['admin']), async (req, res) => {
  const { name, email, password, role } = req.body;
  try {
    const user = await User.create({ name, email, password, role });
    logger.info(`Admin berhasil membuat pengguna baru: ID -> ${user._id}`);
    res.status(201).json(user);
  } catch (error) {
    logger.error(`Gagal membuat pengguna baru: ${error.message}`);
    res.status(500).json({ message: 'Gagal membuat pengguna' });
  }
});

// @route   PUT /api/users/:id
// @desc    Update a user by ID (UPDATE)
// @access  Private (Admin only)
router.put('/:id', protect, restrictTo(['admin']), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Pengguna tidak ditemukan' });
    }
    const { name, email, role } = req.body;
    user.name = name || user.name;
    user.email = email || user.email;
    user.role = role || user.role;
    
    await user.save();
    logger.info(`Admin berhasil memperbarui pengguna: ID -> ${user._id}`);
    res.status(200).json(user);
  } catch (error) {
    logger.error(`Gagal memperbarui pengguna: ID -> ${req.params.id}, Error: ${error.message}`);
    res.status(500).json({ message: 'Gagal memperbarui pengguna' });
  }
});

// @route   DELETE /api/users/:id
// @desc    Delete a user by ID (DELETE)
// @access  Private (Admin only)
router.delete('/:id', protect, restrictTo(['admin']), async (req, res) => {
  try {
    const result = await User.findByIdAndDelete(req.params.id);
    if (!result) {
      return res.status(404).json({ message: 'Pengguna tidak ditemukan' });
    }
    logger.info(`Admin berhasil menghapus pengguna: ID -> ${req.params.id}`);
    res.status(200).json({ message: 'Pengguna berhasil dihapus' });
  } catch (error) {
    logger.error(`Gagal menghapus pengguna: ID -> ${req.params.id}, Error: ${error.message}`);
    res.status(500).json({ message: 'Gagal menghapus pengguna' });
  }
});

// @route   GET /api/users/gurus
// @desc    Dapatkan daftar semua user dengan role 'guru'
// @access  Private (Admin)
router.get('/gurus', protect, restrictTo('admin'), async (req, res) => {
  try {
    const gurus = await User.find({ role: 'guru' }).select('name email');
    res.status(200).json(gurus);
  } catch (error) {
    res.status(500).json({ message: 'Gagal mendapatkan daftar guru' });
  }
});

// @route   GET /api/users/find-by-email
// @desc    Find a user by email (Guru)
// @access  Private (Admin only)
router.get('/find-by-email', protect, restrictTo(['admin']), async (req, res) => {
  try {
    const { email } = req.query;
    const user = await User.findOne({ email, role: 'guru' }).select('name email _id');
    if (!user) {
      return res.status(404).json({ message: 'Instruktur tidak ditemukan.' });
    }
    logger.info(`Admin berhasil mencari user dengan email: ${email}`);
    res.status(200).json(user);
  } catch (error) {
    logger.error(`Error saat mencari user: ${error.message}`);
    res.status(500).json({ message: 'Gagal mencari user' });
  }
});

// @route   GET /api/users/stats
// @desc    Get system statistics (total users, total courses)
// @access  Private (Admin only)
router.get('/stats', protect, restrictTo(['admin']), async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({});
    const totalCourses = await Course.countDocuments({});
    res.status(200).json({ totalUsers, totalCourses });
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil statistik' });
  }
});

// @route   GET /api/users/:studentId/courses
// @desc    Get a student's enrolled courses.
// @access  Private (Orangtua, Admin)
router.get('/:studentId/courses', protect, restrictTo(['orangtua', 'admin']), async (req, res) => {
  try {
    const student = await User.findById(req.params.studentId);
    if (!student || student.role !== 'siswa') {
      return res.status(404).json({ message: 'Siswa tidak ditemukan.' });
    }

    const enrolledCourses = await Course.find({ students: student._id })
      .populate('instructor', 'name email')
      .select('title instructor');

    res.status(200).json({
      studentName: student.name,
      courses: enrolledCourses
    });
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil data siswa.' });
  }
});

// @route   GET /api/users/students
// @desc    Get all users with the 'siswa' role
// @access  Public (sebelumnya Private)
router.get('/students', async (req, res) => { // Hapus middleware 'protect' dan 'restrictTo'
  try {
    const students = await User.find({ role: 'siswa' }).select('name email');
    res.status(200).json(students);
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil daftar siswa' });
  }
});

module.exports = router;