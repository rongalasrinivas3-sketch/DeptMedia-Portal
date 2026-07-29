const Post = require('../models/Post');
const Event = require('../models/Event');
const Notification = require('../models/Notification');

const MAJOR_EVENT_CATEGORIES = [
  'Workshop',
  'Seminar',
  'Placement Drive',
  'Technical Event',
  'Competition',
];

// Helper: Check schedule conflict
const checkScheduleConflict = async (publishDate, publishTime, excludePostId = null) => {
  // Look for any major event scheduled on the exact same date
  const conflictingEvent = await Event.findOne({
    date: publishDate,
    category: { $in: MAJOR_EVENT_CATEGORIES },
  });

  return conflictingEvent;
};

// @desc    Get all posts with filters
// @route   GET /api/posts
// @access  Private
const getPosts = async (req, res) => {
  try {
    const { search, platform, status, month } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { caption: { $regex: search, $options: 'i' } },
        { hashtags: { $regex: search, $options: 'i' } },
      ];
    }

    if (platform && platform !== 'All') {
      query.platform = platform;
    }

    if (status && status !== 'All') {
      query.status = status;
    }

    if (month) {
      query.publishDate = { $regex: `^${month}` };
    }

    const posts = await Post.find(query)
      .populate('createdBy', 'name email role')
      .populate('eventId', 'title category date time venue')
      .sort({ publishDate: -1, publishTime: -1 });

    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single post
// @route   GET /api/posts/:id
// @access  Private
const getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('createdBy', 'name email role')
      .populate('eventId');
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    res.json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Check conflict endpoint (before saving)
// @route   POST /api/posts/check-conflict
// @access  Private
const validateConflict = async (req, res) => {
  try {
    const { publishDate, publishTime, postId } = req.body;
    const conflictEvent = await checkScheduleConflict(publishDate, publishTime, postId);

    if (conflictEvent) {
      return res.json({
        hasConflict: true,
        conflictEvent: {
          title: conflictEvent.title,
          category: conflictEvent.category,
          date: conflictEvent.date,
          time: conflictEvent.time,
          venue: conflictEvent.venue,
        },
        message: `⚠ Schedule Conflict Detected: Another major department event ("${conflictEvent.title}" - ${conflictEvent.category}) is already scheduled for this publishing time. Publishing multiple major announcements simultaneously may reduce visibility. Choose another time or contact the coordinator.`,
      });
    }

    res.json({ hasConflict: false });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create post
// @route   POST /api/posts
// @access  Private
const createPost = async (req, res) => {
  try {
    const {
      title,
      caption,
      hashtags,
      posterImage,
      platform,
      publishDate,
      publishTime,
      status,
      overrideConflict,
      eventId,
      engagement,
    } = req.body;

    // Check Conflict if status is Scheduled
    if (status === 'Scheduled') {
      const conflictEvent = await checkScheduleConflict(publishDate, publishTime);

      if (conflictEvent && !overrideConflict) {
        // Create conflict notification log
        await Notification.create({
          title: 'Conflict Detected',
          message: `Schedule conflict detected for post "${title}" with major event "${conflictEvent.title}" on ${publishDate}.`,
          type: 'warning',
        });

        return res.status(409).json({
          conflict: true,
          conflictEvent: {
            title: conflictEvent.title,
            category: conflictEvent.category,
            date: conflictEvent.date,
            time: conflictEvent.time,
          },
          message: `⚠ Schedule Conflict Detected: Another major department event ("${conflictEvent.title}" - ${conflictEvent.category}) is already scheduled for this publishing time. Publishing multiple major announcements simultaneously may reduce visibility. Choose another time or contact the coordinator.`,
        });
      }

      // If override conflict is attempted by volunteer, reject it
      if (conflictEvent && overrideConflict && req.user.role !== 'Coordinator') {
        return res.status(403).json({
          message: 'Only Department Coordinators are authorized to override schedule conflicts.',
        });
      }
    }

    const post = await Post.create({
      title,
      caption,
      hashtags,
      posterImage,
      platform,
      publishDate,
      publishTime,
      status: status || 'Draft',
      overrideConflict: !!overrideConflict,
      engagement: engagement || { likes: 0, comments: 0, shares: 0, reach: 0 },
      eventId: eventId || null,
      createdBy: req.user._id,
    });

    // Create appropriate notification
    if (status === 'Scheduled') {
      await Notification.create({
        title: 'Post Scheduled',
        message: `Post "${title}" scheduled for ${publishDate} at ${publishTime} on ${platform}.`,
        type: 'info',
      });
    }

    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update post
// @route   PUT /api/posts/:id
// @access  Private
const updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const {
      title,
      publishDate,
      publishTime,
      status,
      overrideConflict,
    } = req.body;

    const targetStatus = status || post.status;
    const targetDate = publishDate || post.publishDate;
    const targetTime = publishTime || post.publishTime;

    if (targetStatus === 'Scheduled') {
      const conflictEvent = await checkScheduleConflict(targetDate, targetTime, req.params.id);

      if (conflictEvent && !overrideConflict) {
        await Notification.create({
          title: 'Conflict Detected',
          message: `Schedule conflict detected while updating post "${title || post.title}" with event "${conflictEvent.title}".`,
          type: 'warning',
        });

        return res.status(409).json({
          conflict: true,
          conflictEvent: {
            title: conflictEvent.title,
            category: conflictEvent.category,
            date: conflictEvent.date,
            time: conflictEvent.time,
          },
          message: `⚠ Schedule Conflict Detected: Another major department event ("${conflictEvent.title}" - ${conflictEvent.category}) is already scheduled for this publishing time. Publishing multiple major announcements simultaneously may reduce visibility. Choose another time or contact the coordinator.`,
        });
      }

      if (conflictEvent && overrideConflict && req.user.role !== 'Coordinator') {
        return res.status(403).json({
          message: 'Only Department Coordinators are authorized to override schedule conflicts.',
        });
      }
    }

    const updatedPost = await Post.findByIdAndUpdate(
      req.params.id,
      { ...req.body },
      { new: true, runValidators: true }
    );

    res.json(updatedPost);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update engagement statistics for published post
// @route   PATCH /api/posts/:id/engagement
// @access  Private
const updateEngagement = async (req, res) => {
  try {
    const { likes, comments, shares, reach } = req.body;
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    post.engagement = {
      likes: likes !== undefined ? likes : post.engagement.likes,
      comments: comments !== undefined ? comments : post.engagement.comments,
      shares: shares !== undefined ? shares : post.engagement.shares,
      reach: reach !== undefined ? reach : post.engagement.reach,
    };

    await post.save();
    res.json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete post
// @route   DELETE /api/posts/:id
// @access  Private
const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    await Post.findByIdAndDelete(req.params.id);
    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getPosts,
  getPostById,
  validateConflict,
  createPost,
  updatePost,
  updateEngagement,
  deletePost,
};
