const express = require('express');
const auth = require('../middlewares/authMiddleware');
const post = require('../controllers/postController');

const router = express.Router();

// Posts collection
router.post('/create', auth, post.createPost);
router.get('/all', auth, post.getAllPosts);
router.get('/mine', auth, post.getMyPosts);
router.patch('/:id', auth, post.updatePost);

// Single post and comments (compatibility with legacy /post)
router.get('/:id', auth, post.getPostById);
router.post('/comment/:id', auth, post.addCommentToPost);

module.exports = router;
