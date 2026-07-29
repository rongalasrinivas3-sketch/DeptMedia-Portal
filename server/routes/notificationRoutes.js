const express = require('express');
const router = express.Router();
const {
  getNotifications,
  markAsRead,
  clearNotifications,
} = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/').get(getNotifications).delete(clearNotifications);
router.patch('/:id/read', markAsRead);

module.exports = router;
