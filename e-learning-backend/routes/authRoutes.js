const express = require('express');
const router = express.Router();
const User = require('../models/User');
const generateToken = require('../utils/jwt');
const { protect } = require('../middlewares/authMiddleware'); 
const logger = require('../config/logger');

// @route POST /api/auth/register
router.post('/register', async (req, res) => {
  const { name, email, password, role, studentId } = req.body;
  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      logger.warn(`Registrasi gagal: Email sudah terdaftar -> ${email}`);
      return res.status(400).json({ message: 'Pengguna sudah terdaftar.' });
    }

    if (role === 'orangtua' && studentId) {
      const student = await User.findById(studentId);
      if (!student || student.role !== 'siswa') {
        return res.status(400).json({ message: 'ID siswa tidak valid.' });
      }
      if (student.parent) {
        return res.status(400).json({ message: 'Siswa ini sudah memiliki orang tua terdaftar.' });
      }

      const user = await User.create({ name, email, password, role });
      student.parent = user._id;
      await student.save();
      logger.info(`Orangtua berhasil mendaftar: ID -> ${user._id}, Anak -> ${student._id}`);
      return res.status(201).json({ message: 'Pendaftaran berhasil!' });
    }

    // Pendaftaran untuk peran lain (siswa, guru, admin)
    const user = await User.create({ name, email, password, role });
    logger.info(`Pengguna berhasil mendaftar: ID -> ${user._id}`);
    res.status(201).json({ message: 'Pendaftaran berhasil!' });
  } catch (error) {
    logger.error(`Registrasi error: ${error.message} - email -> ${email}`);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (user && (await user.matchPassword(password))) {
      const token = generateToken(user._id, user.role);
      res.cookie('token', token, {
        httpOnly: true,
        // secure: process.env.NODE_ENV === 'production',
        secure: false,
        maxAge: 3600000
      });
      logger.info(`Login berhasil: ID Pengguna -> ${user._id}, email -> ${email}`);
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      });
    } else {
      logger.warn(`Login gagal: Kredensial tidak valid -> ${email}`);
      res.status(401).json({ message: 'Email atau password salah' });
    }
  } catch (error) {
    logger.error(`Login error: ${error.message} - email -> ${email}`);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route GET /api/auth/validate-token
// @desc Validate JWT from cookie and return user data
// @access Private
router.get('/validate-token', protect, (req, res) => {
  // `protect` middleware already verified the token from the cookie
  res.status(200).json({
    _id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    role: req.user.role,
  });
});

// @route POST /api/auth/logout
// @desc Log out a user by clearing the JWT cookie
// @access Public
router.post('/logout', (req, res) => {
  // Ambil ID pengguna sebelum cookie dihapus
  const userId = req.user?._id || 'Tidak dikenal';

  // Hapus cookie
  res.clearCookie('token');

  // Log informasi logout
  logger.info(`Logout berhasil: ID Pengguna -> ${userId}`);
  
  res.status(200).json({ message: 'Berhasil logout' });
});

module.exports = router;