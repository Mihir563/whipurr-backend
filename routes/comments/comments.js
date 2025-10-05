const express = require('express')
const r = express.Router();
const auth = require('../../middleware/middleware')
const Comment = require('../../models/comments')

// Create a comment or reply
r.post('/create', auth, async (req, res) => {
  try {
    const { postId, comment, isAnonymous, parentComment } = req.body;
    if (!postId || !comment) {
      return res.status(400).json({ error: 'Post ID and comment are required' });
    }
    const newComment = await Comment.create({
      postedBy: req.user._id,
      post: postId,
      comment,
      isAnonymous: typeof isAnonymous === 'boolean' ? isAnonymous : true,
      parentComment: parentComment || null,
    });
    const populated = await newComment.populate('postedBy', 'username email');
    res.status(201).json({
      message: 'Comment created successfully',
      comment: populated,
    });
  } catch (error) {
    console.error('Error creating comment:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// React to a comment: like or dislike (mutually exclusive, toggle)
r.post('/:id/react', auth, async (req, res) => {
  try {
    const { type } = req.body; // 'like' | 'dislike'
    const { id } = req.params;
    if (!['like', 'dislike'].includes(type)) {
      return res.status(400).json({ error: 'Invalid reaction type' });
    }
    const c = await Comment.findById(id);
    if (!c) return res.status(404).json({ error: 'Comment not found' });
    const userId = String(req.user._id);

    // Initialize maps
    if (!c.likes) c.likes = new Map();
    if (!c.dislikes) c.dislikes = new Map();
    if (!c.userReactions) c.userReactions = new Map();

    const hasLike = c.likes.get(userId) === 1;
    const hasDislike = c.dislikes.get(userId) === 1;

    if (type === 'like') {
      if (hasLike) {
        c.likes.delete(userId); // toggle off
        // sync emoji map
        if (c.userReactions.get(userId) === '👍') c.userReactions.delete(userId);
      } else {
        c.likes.set(userId, 1);
        if (hasDislike) c.dislikes.delete(userId);
        // sync emoji map: set to 👍
        c.userReactions.set(userId, '👍');
      }
    } else if (type === 'dislike') {
      if (hasDislike) {
        c.dislikes.delete(userId); // toggle off
        if (c.userReactions.get(userId) === '👎') c.userReactions.delete(userId);
      } else {
        c.dislikes.set(userId, 1);
        if (hasLike) c.likes.delete(userId);
        c.userReactions.set(userId, '👎');
      }
    }

    await c.save();
    const likesCount = Array.from(c.likes?.values() || []).reduce((a, v) => a + (v === 1 ? 1 : 0), 0);
    const dislikesCount = Array.from(c.dislikes?.values() || []).reduce((a, v) => a + (v === 1 ? 1 : 0), 0);
    const reactionSummary = Array.from(c.userReactions?.values() || []).reduce((acc, emoji) => {
      acc[emoji] = (acc[emoji] || 0) + 1;
      return acc;
    }, {});
    const currentUserReaction = c.userReactions?.get(userId) || null;
    res.status(200).json({
      message: 'Reaction updated',
      likesCount,
      dislikesCount,
      reactionSummary,
      currentUserReaction,
    });
  } catch (error) {
    console.error('Error reacting to comment:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// React to a comment with an emoji. Toggle: same emoji removes, different emoji switches.
r.post('/:id/react-emoji', auth, async (req, res) => {
  try {
    const { emoji } = req.body; // e.g., '👍', '❤️', '😂', '👎'
    const { id } = req.params;
    if (!emoji || typeof emoji !== 'string') {
      return res.status(400).json({ error: 'Emoji is required' });
    }
    const c = await Comment.findById(id);
    if (!c) return res.status(404).json({ error: 'Comment not found' });
    const userId = String(req.user._id);

    if (!c.userReactions) c.userReactions = new Map();

    const prev = c.userReactions.get(userId) || null;
    if (prev === emoji) {
      c.userReactions.delete(userId); // toggle off
      // keep legacy maps in sync when using thumbs
      if (emoji === '👍' && c.likes) c.likes.delete(userId);
      if (emoji === '👎' && c.dislikes) c.dislikes.delete(userId);
    } else {
      c.userReactions.set(userId, emoji);
      // sync legacy thumbs
      if (c.likes) c.likes.delete(userId);
      if (c.dislikes) c.dislikes.delete(userId);
      if (emoji === '👍') c.likes?.set(userId, 1);
      if (emoji === '👎') c.dislikes?.set(userId, 1);
    }

    await c.save();

    const reactionSummary = Array.from(c.userReactions?.values() || []).reduce((acc, e) => {
      acc[e] = (acc[e] || 0) + 1;
      return acc;
    }, {});
    const currentUserReaction = c.userReactions?.get(userId) || null;
    const likesCount = reactionSummary['👍'] || 0;
    const dislikesCount = reactionSummary['👎'] || 0;

    res.status(200).json({
      message: 'Reaction updated',
      reactionSummary,
      currentUserReaction,
      likesCount,
      dislikesCount,
    });
  } catch (error) {
    console.error('Error reacting to comment with emoji:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get nested comments for a post
r.get('/by-post/:postId', auth, async (req, res) => {
  try {
    const { postId } = req.params;
    const all = await Comment.find({ post: postId })
      .sort({ createdAt: 1 })
      .populate('postedBy', 'username email');

    // Build tree
    const byId = new Map();
    const children = new Map();
    all.forEach((c) => {
      byId.set(String(c._id), c.toObject());
      children.set(String(c._id), []);
    });
    const roots = [];
    all.forEach((c) => {
      if (c.parentComment) {
        const pid = String(c.parentComment);
        if (!children.has(pid)) children.set(pid, []);
        children.get(pid).push(byId.get(String(c._id)));
      } else {
        roots.push(byId.get(String(c._id)));
      }
    });
    // Attach replies arrays
    roots.forEach((r) => {
      r.replies = children.get(String(r._id)) || [];
    });
    
    // counts
    const summarize = (m) => {
      const vals = m instanceof Map ? Array.from(m.values()) : Object.values(m || {});
      return vals.reduce((acc, e) => {
        acc[e] = (acc[e] || 0) + 1;
        return acc;
      }, {});
    };
  const withCounts = (list, userId) =>
      list.map((c) => ({
        ...c,
        reactionSummary: summarize(c.userReactions),
        likesCount: summarize(c.userReactions)['👍'] || 0,
        dislikesCount: summarize(c.userReactions)['👎'] || 0,
        currentUserReaction: (c.userReactions && c.userReactions.get ? c.userReactions.get(String(userId)) : (c.userReactions ? c.userReactions[String(userId)] : null)) || null,
        replies: (c.replies || []).map((rc) => ({
          ...rc,
          reactionSummary: summarize(rc.userReactions),
          likesCount: summarize(rc.userReactions)['👍'] || 0,
          dislikesCount: summarize(rc.userReactions)['👎'] || 0,
          currentUserReaction: (rc.userReactions && rc.userReactions.get ? rc.userReactions.get(String(userId)) : (rc.userReactions ? rc.userReactions[String(userId)] : null)) || null,
        })),
      }));

    res.status(200).json({ comments: withCounts(roots, req.user._id) });
  } catch (error) {
    console.error('Error fetching comments by post:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = r;