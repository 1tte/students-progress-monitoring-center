const mongoose = require('mongoose');

// Buat skema untuk sub-dokumen komentar
const commentSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true,
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  authorName: {
    type: String,
    required: true,
  }
}, { timestamps: true });


const postSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Judul tidak boleh kosong'],
    trim: true,
  },
  content: {
    type: String,
    required: [true, 'Konten tidak boleh kosong'],
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  authorName: {
    type: String,
    required: true,
  },
  // TAMBAHKAN BAGIAN INI
  comments: [commentSchema], // Array yang berisi dokumen komentar
  upvotes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  downvotes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }]
}, {
  timestamps: true,
});

const Post = mongoose.model('Post', postSchema);

module.exports = Post;