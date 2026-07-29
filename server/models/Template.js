const mongoose = require('mongoose');

const templateSchema = new mongoose.Schema(
  {
    templateName: {
      type: String,
      required: [true, 'Template name is required'],
      trim: true,
    },
    poster: {
      type: String, // Data URL or Image Link
      default: '',
    },
    caption: {
      type: String,
      required: [true, 'Caption is required'],
    },
    hashtags: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      default: 'General',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Template', templateSchema);
