const express = require('express');
const router = express.Router();
const {
  createPost,
  getAllPosts,
  getPostById,
  updatePost,
  deletePost,
  addComment,
  voteOnPost, // <-- Impor fungsi baru
} = require('../controllers/forumController');
const protect = require('../middlewares/protect');

router.use(protect);

router.route('/')
  .post(createPost)
  .get(getAllPosts);

// TAMBAHKAN RUTE INI
router.route('/:postId/comments').post(addComment);

router.route('/:postId')
  .get(getPostById)
  .put(updatePost)
  .delete(deletePost);

// TAMBAHKAN RUTE INI
router.route('/:postId/vote').post(voteOnPost);

module.exports = router;