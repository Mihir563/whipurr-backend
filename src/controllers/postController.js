const Post = require("../models/Post");
const Comment = require("../models/Comment");

async function createPost(req, res) {
  try {
    const { title, content, mood, isAnonymous, imageUrl, imagePath } = req.body;
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    if (!title || !content)
      return res.status(400).json({ error: "Title and content are required" });

    const newPost = await Post.create({
      title,
      content,
      mood: mood || "neutral",
      isAnonymous: typeof isAnonymous === "boolean" ? isAnonymous : true,
      imageUrl:
        typeof imageUrl === "string"
          ? imageUrl
          : imageUrl === null
          ? null
          : undefined,
      imagePath:
        typeof imagePath === "string"
          ? imagePath
          : imagePath === null
          ? null
          : undefined,
      postedBy: req.user._id,
    });

    res
      .status(201)
      .json({ message: "Post created successfully", post: newPost });
  } catch (error) {
    console.error("Error creating post:", error);
    res.status(500).json({ message: "Internal server error" });
  }
}

async function getAllPosts(req, res) {
  try {
    const posts = await Post.find()
      .populate("postedBy", "username email")
      .sort({ createdAt: -1 });
    const ids = posts.map((p) => p._id);
    const counts = await Comment.aggregate([
      { $match: { post: { $in: ids } } },
      { $group: { _id: "$post", count: { $sum: 1 } } },
    ]);
    const map = counts.reduce((m, { _id, count }) => {
      m[String(_id)] = count;
      return m;
    }, {});
    const withCounts = posts.map((p) => {
      const postObj = p.toObject();

      //  Hide user details if the post is anonymous
      if (postObj.isAnonymous) {
        postObj.postedBy = null;
      }

      return {
        ...postObj,
        commentsCount: map[String(p._id)] || 0,
      };
    });
    res.status(200).json({ posts: withCounts });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
}

async function getMyPosts(req, res) {
  try {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    const posts = await Post.find({ postedBy: req.user._id })
      .populate("postedBy", "username email")
      .sort({ createdAt: -1 });
    const ids = posts.map((p) => p._id);
    const counts = await Comment.aggregate([
      { $match: { post: { $in: ids } } },
      { $group: { _id: "$post", count: { $sum: 1 } } },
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
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
}

async function getPostById(req, res) {
  try {
    const post = await Post.findById(req.params.id).populate(
      "postedBy",
      "username email"
    );
    if (!post) return res.status(404).json({ error: "Post not found" });
    // const comments = await Comment.find({ post: req.params.id }).sort({ createdAt: 1 }).populate('postedBy', 'username email');

    // return post without the users details if anonymous

    const isAnonymous = post.isAnonymous;
    if (isAnonymous) {
      post.postedBy = null;
    }

    res
      .status(200)
      .json({ message: "post fetched successfully ", ...post.toObject() });
  } catch (error) {
    console.error("Error fetching post:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

async function addCommentToPost(req, res) {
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
    res
      .status(201)
      .json({ message: "Comment added successfully", comment: populated });
  } catch (error) {
    console.error("Error adding comment:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

async function updatePost(req, res) {
  try {
    const { id } = req.params;
    const { title, content, mood, isAnonymous, imageUrl, imagePath } = req.body;
    if (
      !title &&
      !content &&
      !mood &&
      typeof isAnonymous === "undefined" &&
      typeof imageUrl === "undefined" &&
      typeof imagePath === "undefined"
    ) {
      return res.status(400).json({ error: "At least one field is required" });
    }
    const update = {
      title: title || undefined,
      content: content || undefined,
      mood: mood || undefined,
      isAnonymous: typeof isAnonymous === "boolean" ? isAnonymous : undefined,
    };
    // Allow setting or clearing images explicitly
    if (Object.prototype.hasOwnProperty.call(req.body, "imageUrl")) {
      update.imageUrl = imageUrl;
    }
    if (Object.prototype.hasOwnProperty.call(req.body, "imagePath")) {
      update.imagePath = imagePath;
    }
    const updatedPost = await Post.findByIdAndUpdate(id, update, { new: true });
    if (!updatedPost) return res.status(404).json({ error: "Post not found" });
    res
      .status(200)
      .json({ message: "Post updated successfully", post: updatedPost });
  } catch (error) {
    console.error("Error updating post:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

module.exports = {
  createPost,
  getAllPosts,
  getMyPosts,
  getPostById,
  addCommentToPost,
  updatePost,
};
