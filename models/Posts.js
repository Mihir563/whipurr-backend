const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    content: {
        type: String,
        required: true,
        trim: true
    },
    mood: {
        type: String,
        enum: [
            'happy', 'sad', 'angry', 'excited',
            'anxious', 'calm', 'thoughtful',
            'confused', 'motivated', 'neutral'
        ],
        default: 'neutral'
    },
    isAnonymous: {
        type: Boolean,
        default: true // Default to anonymous for safety
    },
    postedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true, // Always store internally

    },
    reactions: {
        type: Map,
        of: Number,
        default: {}
    },
    comments: [{
        postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        comment: { type: String, required: true },
        isAnonymous: { type: Boolean, default: true }, // New field for comment anonymity
        createdAt: { type: Date, default: Date.now }
    }],
    sharedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    sharedAt: { type: Date, default: null }
}, { timestamps: true });

const Post = mongoose.model('Post', postSchema);
module.exports = Post;
