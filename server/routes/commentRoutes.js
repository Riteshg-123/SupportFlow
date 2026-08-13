const express = require('express');
const router = express.Router();
const {
  addComment,
  getCommentsByTicket,
  deleteComment
} = require('../controllers/commentController');

const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, addComment);

router.route('/ticket/:ticketId')
  .get(getCommentsByTicket);

router.route('/:id')
  .delete(protect, authorize('admin'), deleteComment);

module.exports = router;
