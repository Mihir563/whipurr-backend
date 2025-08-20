const mongoose = require('mongoose')

const commentSchema = new mongoose.Schema({
    postedBy : {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    post: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Post',
        required: true,
        index: true,
    },
    parentComment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Comment',
        default: null,
        index: true,
    },
    comment: {
        type: String,
        required: true,
        trim: true,
    },
    isAnonymous: {
        type: Boolean,
        default: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    likes: {
        type: Map,
        of: Number,
        default: {},
    },
    dislikes: {
        type: Map,
        of: Number,
        default: {},
    },
    // Map of userId -> emoji (e.g., "👍", "❤️"). This supersedes likes/dislikes.
    userReactions: {
        type: Map,
        of: String,
        default: {},
    },
    sharedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
    sharedAt: {
        type: Date,
        default: null,
    },
    shares: {
        type: Map,
        of: Number,
        default: {},
    },
    replies: [{
        postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        comment: { type: String, required: true },
        isAnonymous: { type: Boolean, default: true }, // New field for comment anonymity
        createdAt: { type: Date, default: Date.now }
    }]
}, { timestamps: true })

module.exports = mongoose.model('Comment', commentSchema);