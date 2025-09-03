const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Notification = require('../models/Notification');
const { protect, restrictTo } = require('../middlewares/authMiddleware');
const logger = require('../config/logger');

// @route   POST /api/notifications/broadcast
// @desc    Send a broadcast message to a specific role
// @access  Private (Admin only)
router.post('/broadcast', protect, restrictTo(['admin']), async (req, res) => {
  const { recipientRole, subject, message } = req.body;
  try {
    const recipients = await User.find({ role: recipientRole }).select('_id');

    if (recipients.length === 0) {
      return res.status(404).json({ message: 'Tidak ada pengguna dengan peran tersebut.' });
    }

    const notifications = recipients.map(recipient => ({
      sender: req.user._id,
      recipient: recipient._id,
      subject,
      message,
    }));

    await Notification.insertMany(notifications);
    logger.info(`Admin ${req.user._id} mengirimkan broadcast ke ${recipients.length} pengguna dengan peran ${recipientRole}`);

    res.status(201).json({ message: `Berhasil mengirimkan notifikasi ke ${recipients.length} pengguna.` });
  } catch (error) {
    logger.error(`Gagal mengirimkan broadcast: ${error.message}`);
    res.status(500).json({ message: 'Gagal mengirimkan broadcast.' });
  }
});

// @route   GET /api/notifications/my
// @desc    Get all notifications for the authenticated user
// @access  Private
router.get('/my', protect, async (req, res) => {
  try {
    const notifications = await Notification.find({ recipient: req.user._id })
      .sort({ createdAt: -1 })
      .select('subject message isRead createdAt');

    res.status(200).json(notifications);
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil notifikasi.' });
  }
});

// @route   PUT /api/notifications/:id/read
// @desc    Mark a notification as read
// @access  Private
router.put('/:id/read', protect, async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user._id },
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: 'Notifikasi tidak ditemukan.' });
    }

    res.status(200).json({ message: 'Notifikasi berhasil ditandai sebagai sudah dibaca.' });
  } catch (error) {
    res.status(500).json({ message: 'Gagal memperbarui notifikasi.' });
  }
});


module.exports = router;