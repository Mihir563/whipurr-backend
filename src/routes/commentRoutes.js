const express = require('express');
const auth = require('../middlewares/authMiddleware');
const c = require('../controllers/commentController');

const router = express.Router();

router.post('/create', auth, c.createComment);
router.post('/:id/react', auth, c.reactComment);
router.post('/:id/react-emoji', auth, c.reactEmojiComment);
router.get('/by-post/:postId', auth, c.getCommentsByPost);

module.exports = router;
