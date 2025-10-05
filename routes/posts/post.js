const express = require("express");
const r = express.Router();
const auth = require("../../middleware/middleware");
const Post = require("../../models/Posts");
const Comment = require("../../models/comments");

r.get("/:id", auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate("postedBy", "username email");
    if (!post) return res.status(404).json({ error: "Post not found" });
    const comments = await Comment.find({ post: req.params.id })
      .sort({ createdAt: 1 })
      .populate("postedBy", "username email");
    // Return post object with comments array to keep frontend stable
    res.status(200).json({message: "Post Fetched Successfullyj ", ...post.toObject(), comments });
  } catch (error) {
    console.error("Error fetching post:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

r.post("/comment/:id", auth, async (req, res) => {
  try {
    const { comment, isAnonymous } = req.body;
    if (!comment) return res.status(400).json({ error: "Comment is required" });
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: "Post not found" });
    const created = await Comment.create({
      post: req.params.id,
      comment,
      isAnonymous: typeof isAnonymous === "boolean" ? isAnonymous : true,
      postedBy: req.user._id,
    });
    const populated = await created.populate("postedBy", "username email");
    res.status(201).json({ message: "Comment added successfully", comment: populated });
  } catch (error) {
    console.error("Error adding comment:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});


// Update a post
r.patch("/:id", auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, mood, isAnonymous } = req.body;

    // Check if at least one field is provided
    if (!title && !content && !mood && typeof isAnonymous === "undefined") {
      return res.status(400).json({ error: "At least one field is required" });
    }

    const updatedPost = await Post.findByIdAndUpdate(id, {
      title: title || undefined,
      content: content || undefined,
      mood: mood || undefined,
      isAnonymous: typeof isAnonymous === "boolean" ? isAnonymous : undefined,
    }, { new: true });

    if (!updatedPost) return res.status(404).json({ error: "Post not found" });

    res.status(200).json({ message: "Post updated successfully", post: updatedPost });
  } catch (error) {
    console.error("Error updating post:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = r;
