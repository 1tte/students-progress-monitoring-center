const jwt = require('jsonwebtoken');
const User = require('../models/User'); // Sesuaikan path jika perlu

const protect = async (req, res, next) => {
  let token;

  // Ambil token dari cookie yang dikirim oleh client
  if (req.cookies.token) {
    try {
      // 1. Verifikasi token
      token = req.cookies.token;
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // 2. Cari pengguna berdasarkan ID dari token, tanpa password
      req.user = await User.findById(decoded.id).select('-password');
      
      if (!req.user) {
        return res.status(401).json({ message: 'Pengguna tidak ditemukan.' });
      }

      // 3. Lanjutkan ke rute berikutnya
      next();
    } catch (error) {
      console.error(error);
      return res.status(401).json({ message: 'Tidak terotentikasi, token gagal.' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Tidak terotentikasi, tidak ada token.' });
  }
};

module.exports = protect;