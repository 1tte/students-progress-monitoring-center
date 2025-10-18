const Post = require('../models/postModel');

// @desc    Membuat postingan baru
// @route   POST /api/forum
// @access  Private (Admin, Guru, Siswa)
exports.createPost = async (req, res) => {
  const { title, content } = req.body;
  const { _id: authorId, name: authorName, role } = req.user;

  // Aturan: Orang tua tidak boleh membuat postingan
  if (role === 'orangtua') {
    return res.status(403).json({ message: 'Anda tidak diizinkan membuat postingan.' });
  }

  if (!title || !content) {
    return res.status(400).json({ message: 'Judul dan konten harus diisi.' });
  }

  try {
    const post = await Post.create({
      title,
      content,
      author: authorId,
      authorName: authorName,
    });
    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan pada server.', error });
  }
};

// @desc    Mendapatkan semua postingan
// @route   GET /api/forum
// @access  Private (Semua role)
exports.getAllPosts = async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 }); // Tampilkan yang terbaru dulu
    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan pada server.', error });
  }
};

// @desc    Mendapatkan satu postingan by ID
// @route   GET /api/forum/:postId
// @access  Private (Semua role)
exports.getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);
    if (!post) {
      return res.status(404).json({ message: 'Postingan tidak ditemukan.' });
    }
    res.status(200).json(post);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan pada server.', error });
  }
};

// @desc    Memperbarui postingan
// @route   PUT /api/forum/:postId
// @access  Private (Admin, Guru, Penulis asli)
exports.updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ message: 'Postingan tidak ditemukan.' });
    }

    const user = req.user;
    // Cek hak akses: admin, guru, atau siswa yang merupakan penulis postingan
    const isAllowed =
      user.role === 'admin' ||
      user.role === 'guru' ||
      (user.role === 'siswa' && post.author.toString() === user._id.toString());

    if (!isAllowed) {
      return res.status(403).json({ message: 'Anda tidak memiliki izin untuk mengedit postingan ini.' });
    }

    const updatedPost = await Post.findByIdAndUpdate(req.params.postId, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json(updatedPost);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan pada server.', error });
  }
};

// @desc    Menghapus postingan
// @route   DELETE /api/forum/:postId
// @access  Private (Admin, Guru, Penulis asli)
exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ message: 'Postingan tidak ditemukan.' });
    }
    
    const user = req.user;
    // Logika hak akses yang sama dengan update
    const isAllowed =
      user.role === 'admin' ||
      user.role === 'guru' ||
      (user.role === 'siswa' && post.author.toString() === user._id.toString());

    if (!isAllowed) {
      return res.status(403).json({ message: 'Anda tidak memiliki izin untuk menghapus postingan ini.' });
    }

    await Post.findByIdAndDelete(req.params.postId);

    res.status(200).json({ message: 'Postingan berhasil dihapus.' });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan pada server.', error });
  }
};

// @desc    Menambahkan komentar baru ke postingan
// @route   POST /api/forum/:postId/comments
// @access  Private (Selain Orang Tua)
exports.addComment = async (req, res) => {
  const { text } = req.body;
  const { postId } = req.params;
  const { _id: authorId, name: authorName, role } = req.user;

  // Aturan: Orang tua tidak boleh berkomentar
  if (role === 'orangtua') {
    return res.status(403).json({ message: 'Anda tidak diizinkan untuk berkomentar.' });
  }

  if (!text) {
    return res.status(400).json({ message: 'Komentar tidak boleh kosong.' });
  }

  try {
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: 'Postingan tidak ditemukan.' });
    }

    const newComment = {
      text,
      author: authorId,
      authorName: authorName,
    };

    post.comments.push(newComment);
    await post.save();

    res.status(201).json(post); // Kirim kembali seluruh post yang sudah terupdate
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan pada server.', error });
  }
};

// @desc    Memberikan vote pada sebuah postingan (upvote/downvote)
// @route   POST /api/forum/:postId/vote
// @access  Private
exports.voteOnPost = async (req, res) => {
  const { voteType } = req.body; // 'up' atau 'down'
  const { postId } = req.params;
  const userId = req.user._id;

  if (!['up', 'down'].includes(voteType)) {
    return res.status(400).json({ message: 'Tipe vote tidak valid.' });
  }

  try {
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: 'Postingan tidak ditemukan.' });
    }

    const hasUpvoted = post.upvotes.includes(userId);
    const hasDownvoted = post.downvotes.includes(userId);

    if (voteType === 'up') {
      if (hasUpvoted) {
        // Jika sudah upvote, batalkan upvote
        post.upvotes.pull(userId);
      } else {
        // Jika belum upvote, tambahkan upvote
        post.upvotes.push(userId);
        // Jika sebelumnya downvote, batalkan downvote
        if (hasDownvoted) {
          post.downvotes.pull(userId);
        }
      }
    } else if (voteType === 'down') {
      if (hasDownvoted) {
        // Jika sudah downvote, batalkan downvote
        post.downvotes.pull(userId);
      } else {
        // Jika belum downvote, tambahkan downvote
        post.downvotes.push(userId);
        // Jika sebelumnya upvote, batalkan upvote
        if (hasUpvoted) {
          post.upvotes.pull(userId);
        }
      }
    }

    await post.save();
    res.status(200).json(post); // Kirim kembali post yang sudah terupdate
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan pada server.', error });
  }
};