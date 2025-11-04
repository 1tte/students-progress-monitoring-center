const express = require('express');
const router = express.Router();
const multer = require('multer');
const Course = require('../models/Course');
const Lesson = require('../models/Lesson'); // Impor model Lesson
const { protect, restrictTo } = require('../middlewares/authMiddleware');
const logger = require('../config/logger');

// Konfigurasi Multer untuk penyimpanan file
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage: storage });

// Rute-rute publik atau tanpa parameter
// @route   GET /api/courses/my-enrolled-courses
// @desc    Get courses that the authenticated student is enrolled in
// @route   GET /api/courses/my-enrolled-courses
router.get('/my-enrolled-courses', protect, restrictTo(['siswa']), async (req, res) => {
  try {
    const courses = await Course.find({ students: req.user._id })
      .populate('instructor', 'name email')
      .select('_id title description instructor'); // <--- TAMBAHKAN _id
    res.status(200).json(courses);
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil daftar kursus yang diikuti' });
  }
});

// @route   GET /api/courses/discover
// @desc    Get all courses that the student is not yet enrolled in
// @route   GET /api/courses/discover
router.get('/discover', protect, restrictTo(['siswa']), async (req, res) => {
  try {
    const courses = await Course.find({ students: { $nin: [req.user._id] } })
      .populate('instructor', 'name email')
      .select('_id title description instructor'); // <--- TAMBAKAN _id
    res.status(200).json(courses);
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil kursus' });
  }
});

// @route   GET /api/courses/my
// @desc    Get courses created by the authenticated instructor
// @access  Private (Guru, Admin)
router.get('/my', protect, restrictTo(['guru', 'admin']), async (req, res) => {
  try {
    const courses = await Course.find({ instructor: req.user._id })
      .populate('instructor', 'name email')
      .select('-students');
    logger.info(`Daftar kursus guru berhasil diambil. ID Guru: ${req.user._id}, Total: ${courses.length}`);
    res.status(200).json(courses);
  } catch (error) {
    logger.error(`Gagal mengambil daftar kursus guru: ${error.message}`);
    res.status(500).json({ message: 'Gagal mengambil daftar kursus guru' });
  }
});

// Rute-rute dengan parameter dinamis
// @route   POST /api/courses
// @desc    Create a new course (CREATE)
// @access  Private (Guru, Admin)
router.post('/', protect, restrictTo(['guru', 'admin']), async (req, res) => {
  const { title, description } = req.body;
  try {
    const newCourse = new Course({
      title,
      description,
      instructor: req.user._id,
    });
    const savedCourse = await newCourse.save();
    logger.info(`Kursus baru dibuat oleh Guru: ${req.user._id}, ID Kursus: ${savedCourse._id}`);
    await savedCourse.populate('instructor', 'name email');
    res.status(201).json(savedCourse);
  } catch (error) {
    logger.error(`Gagal membuat kursus: ${error.message}`);
    res.status(500).json({ message: 'Gagal membuat kursus' });
  }
});

// @route   GET /api/courses
// @desc    Get all courses (READ)
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const courses = await Course.find().populate('instructor', 'name email').select('-students');
    logger.info(`Daftar kursus berhasil diambil. Total: ${courses.length}`);
    res.status(200).json(courses);
  } catch (error) {
    logger.error(`Gagal mengambil daftar kursus: ${error.message}`);
    res.status(500).json({ message: 'Gagal mengambil daftar kursus' });
  }
});

// @route   PUT /api/courses/:id
// @desc    Update a course (UPDATE)
// @access  Private (Guru, Admin)
router.put('/:id', protect, restrictTo(['guru', 'admin']), async (req, res) => {
  const { title, description, instructor } = req.body;
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Kursus tidak ditemukan' });
    }
    
    // Periksa apakah pengguna adalah instruktur kursus ini atau admin
    if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Anda tidak diizinkan untuk mengedit kursus ini' });
    }
    
    course.title = title || course.title;
    course.description = description || course.description;
    if (req.user.role === 'admin' && instructor) {
      course.instructor = instructor;
    }

    const updatedCourse = await course.save();
    logger.info(`Kursus berhasil diperbarui: ID Kursus -> ${updatedCourse._id}`);
    await updatedCourse.populate('instructor', 'name email');
    res.status(200).json(updatedCourse);
  } catch (error) {
    logger.error(`Gagal memperbarui kursus: ${error.message}`);
    res.status(500).json({ message: 'Gagal memperbarui kursus' });
  }
});

// @route   DELETE /api/courses/:id
// @desc    Delete a course (DELETE)
// @access  Private (Guru, Admin)
router.delete('/:id', protect, restrictTo(['guru', 'admin']), async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Kursus tidak ditemukan' });
    }
    
    if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Anda tidak diizinkan untuk menghapus kursus ini' });
    }
    
    await course.deleteOne();
    logger.info(`Kursus berhasil dihapus: ID Kursus -> ${req.params.id}`);
    res.status(200).json({ message: 'Kursus berhasil dihapus' });
  } catch (error) {
    logger.error(`Gagal menghapus kursus: ${error.message}`);
    res.status(500).json({ message: 'Gagal menghapus kursus' });
  }
});

// @route   GET /api/courses/:id
// @desc    Get a single course by ID
// @access  Private (Siswa, Guru, Admin)
router.get('/:id', protect, restrictTo(['siswa', 'guru', 'admin']), async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('instructor', 'name email')
      .populate('students', 'name email');

    if (!course) {
      return res.status(404).json({ message: 'Kursus tidak ditemukan' });
    }
    res.status(200).json(course);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(404).json({ message: 'Format ID kursus tidak valid' });
    }
    res.status(500).json({ message: 'Gagal mengambil detail kursus', error: error.message });
  }
});

// @route   POST /api/courses/:id/enroll
// @desc    Enroll a student into a course
// @access  Private (Siswa)
router.post('/:id/enroll', protect, restrictTo(['siswa']), async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Kursus tidak ditemukan' });
    }
    if (course.students.includes(req.user._id)) {
      return res.status(400).json({ message: 'Anda sudah terdaftar di kursus ini' });
    }
    course.students.push(req.user._id);
    await course.save();
    res.status(200).json({ message: 'Berhasil bergabung dengan kursus' });
  } catch (error) {
    res.status(500).json({ message: 'Gagal bergabung dengan kursus' });
  }
});

// Rute-rute materi pelajaran (Lessons)
// @route   POST /api/courses/:courseId/lessons
// @desc    Add a new lesson to a course (CREATE)
// @access  Private (Guru, Admin)
router.post('/:courseId/lessons', protect, restrictTo(['guru', 'admin']), upload.single('image'), async (req, res) => {
  try {
    const { title, content } = req.body;
    const courseId = req.params.courseId;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const newLesson = new Lesson({
      title,
      content,
      course: courseId,
      image: imageUrl
    });
    await newLesson.save();
    logger.info(`Materi baru ditambahkan ke kursus ${courseId}`);
    res.status(201).json(newLesson);
  } catch (error) {
    logger.error(`Gagal membuat materi: ${error.message}`);
    res.status(500).json({ message: 'Gagal membuat materi' });
  }
});

// @route   GET /api/courses/:courseId/lessons
// @desc    Get all lessons for a course (READ)
// @access  Private (Siswa, Guru, Admin)
router.get('/:courseId/lessons', protect, restrictTo(['siswa', 'guru', 'admin']), async (req, res) => {
  try {
    const courseId = req.params.courseId;
    if (!courseId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: 'Format ID kursus tidak valid.' });
    }

    const lessons = await Lesson.find({ course: courseId });
    if (!lessons.length) {
      return res.status(200).json([]);
    }
    res.status(200).json(lessons);
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil materi' });
  }
});

// @route   PUT /api/courses/:courseId/lessons/:lessonId
// @desc    Update a lesson (UPDATE)
// @access  Private (Guru, Admin)
router.put('/:courseId/lessons/:lessonId', protect, restrictTo(['guru', 'admin']), upload.single('image'), async (req, res) => {
  try {
    const { title, content } = req.body;
    const lesson = await Lesson.findById(req.params.lessonId);
    if (!lesson) {
      return res.status(404).json({ message: 'Materi tidak ditemukan' });
    }
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : lesson.image;
    lesson.title = title || lesson.title;
    lesson.content = content || lesson.content;
    lesson.image = imageUrl;
    await lesson.save();
    res.status(200).json(lesson);
  } catch (error) {
    res.status(500).json({ message: 'Gagal memperbarui materi' });
  }
});

// @route   DELETE /api/courses/:courseId/lessons/:lessonId
// @desc    Delete a lesson (DELETE)
// @access  Private (Guru, Admin)
router.delete('/:courseId/lessons/:lessonId', protect, restrictTo(['guru', 'admin']), async (req, res) => {
  try {
    const result = await Lesson.findByIdAndDelete(req.params.lessonId);
    if (!result) {
      return res.status(404).json({ message: 'Materi tidak ditemukan' });
    }
    res.status(200).json({ message: 'Materi berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Gagal menghapus materi' });
  }
});


// @route   GET /api/users/my-child-courses
// @desc    Get the authenticated parent's child's enrolled courses
// @access  Private (Orangtua)
router.get('/my-child-courses', protect, restrictTo(['orangtua']), async (req, res) => {
  try {
    const parentId = req.user._id;

    // Cari siswa yang memiliki parent yang cocok dengan ID orang tua yang sedang login
    const student = await User.findOne({ parent: parentId });
    if (!student) {
      return res.status(404).json({ message: 'Anak tidak ditemukan.' });
    }

    const enrolledCourses = await Course.find({ students: student._id })
      .populate('instructor', 'name email')
      .select('title instructor');

    res.status(200).json({
      studentName: student.name,
      courses: enrolledCourses
    });
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil data anak.', error: error.message });
  }
});

// @route   POST /api/courses/:id/unenroll
// @desc    Unenroll a student from a course
// @access  Private (Siswa)
router.post('/:id/unenroll', protect, restrictTo(['siswa']), async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Kursus tidak ditemukan' });
    }
    
    // Hapus siswa dari array students
    course.students.pull(req.user._id);
    await course.save();
    
    res.status(200).json({ message: 'Berhasil keluar dari kursus' });
  } catch (error) {
    res.status(500).json({ message: 'Gagal keluar dari kursus' });
  }
});

module.exports = router;