const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Post title is required'],
      trim: true,
    },
    caption: {
      type: String,
      required: [true, 'Caption is required'],
    },
    hashtags: {
      type: String,
      default: '',
    },
    posterImage: {
      type: String, // Data URL (Base64) or Image Link
      default: '',
    },
    platform: {
      type: String,
      required: [true, 'Platform is required'],
      enum: ['Instagram', 'Facebook', 'LinkedIn', 'X'],
    },
    publishDate: {
      type: String, // Format: YYYY-MM-DD
      required: [true, 'Publish date is required'],
    },
    publishTime: {
      type: String, // Format: HH:MM
      required: [true, 'Publish time is required'],
    },
    status: {
      type: String,
      enum: ['Draft', 'Scheduled', 'Published'],
      default: 'Draft',
    },
    overrideConflict: {
      type: Boolean,
      default: false,
    },
    engagement: {
      likes: { type: Number, default: 0 },
      comments: { type: Number, default: 0 },
      shares: { type: Number, default: 0 },
      reach: { type: Number, default: 0 },
    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Post', postSchema);
