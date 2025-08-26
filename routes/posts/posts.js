const express = require('express');
const Post = require('../../models/Posts');
const Comment = require('../../models/comments');
const r = express.Router();
const authMiddleware = require('../../middleware/middleware')

r.post('/create',authMiddleware, async (req, res) => {
    try {
        const { title, content, mood, isAnonymous } = req.body;

        // Check if user is authenticated
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Basic validation
        if (!title || !content) {
            return res.status(400).json({ error: 'Title and content are required' });
        }

        // Create post
        const newPost = await Post.create({
            title,
            content,
            mood: mood || 'neutral',
            isAnonymous: typeof isAnonymous === 'boolean' ? isAnonymous : true,
            postedBy: req.user._id
        });

        res.status(201).json({
            message: 'Post created successfully',
            post: newPost
        });

    } catch (error) {
        console.error('Error creating post:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

r.get('/all', async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('postedBy', 'username email')
      .sort({ createdAt: -1 });

    const ids = posts.map((p) => p._id);
    const counts = await Comment.aggregate([
      { $match: { post: { $in: ids } } },
      { $group: { _id: '$post', count: { $sum: 1 } } },
    ]);
    const map = counts.reduce((m, { _id, count }) => {
      m[String(_id)] = count;
      return m;
    }, {});

    const withCounts = posts.map((p) => ({
      ...p.toObject(),
      commentsCount: map[String(p._id)] || 0,
    }));

    res.status(200).json({ posts: withCounts });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
})

// Get posts created by the current user
r.get('/mine', async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const posts = await Post.find({ postedBy: req.user._id })
      .populate('postedBy', 'username email')
      .sort({ createdAt: -1 });

    const ids = posts.map((p) => p._id);
    const counts = await Comment.aggregate([
      { $match: { post: { $in: ids } } },
      { $group: { _id: '$post', count: { $sum: 1 } } },
    ]);
    const map = counts.reduce((m, { _id, count }) => {
      m[String(_id)] = count;
      return m;
    }, {});

    const withCounts = posts.map((p) => ({
      ...p.toObject(),
      commentsCount: map[String(p._id)] || 0,
    }));

    const withAnon = withCounts.map((p) => ({
      ...p,
      postedBy: p.postedBy.isAnonymous ? { username: "Anonymous" } : p.postedBy,
    }));

    res.status(200).json({ posts: withAnon });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
})

module.exports = r;
