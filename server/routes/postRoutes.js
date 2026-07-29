const express = require('express');
const router = express.Router();
const {
  getPosts,
  getPostById,
  validateConflict,
  createPost,
  updatePost,
  updateEngagement,
  deletePost,
} = require('../controllers/postController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/check-conflict', validateConflict);
router.route('/').get(getPosts).post(createPost);
router.route('/:id').get(getPostById).put(updatePost).delete(deletePost);
router.patch('/:id/engagement', updateEngagement);

module.exports = router;
