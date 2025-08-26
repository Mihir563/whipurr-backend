const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  content: { type: String, required: true, trim: true },
  mood: {
    type: String,
    enum: ['happy','sad','angry','excited','anxious','calm','thoughtful','confused','motivated','neutral'],
    default: 'neutral'
  },
  imageUrl: { type: String, default: null },
  imagePath: { type: String, default: null },
  isAnonymous: { type: Boolean, default: true },
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reactions: { type: Map, of: Number, default: {} },
  comments: [{
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    comment: { type: String, required: true },
    isAnonymous: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
  }],
  sharedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  sharedAt: { type: Date, default: null },
}, { timestamps: true });

module.exports = mongoose.model('Post', postSchema);
