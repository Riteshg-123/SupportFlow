const express = require('express');

const router = express.Router();

const {
  addComment,
  getCommentsByTicket,
  deleteComment
} = require('../controllers/commentController');

const { protect, authorize } = require('../middleware/authMiddleware');

// Add comment
router.route('/')
  .post(
    protect,
    authorize('customer', 'agent', 'admin'),
    addComment
  );

// Get comments for a ticket
router.route('/ticket/:ticketId')
  .get(
    protect,
    authorize('customer', 'agent', 'admin'),
    getCommentsByTicket
  );

// Delete comment - Admin only
router.route('/:id')
  .delete(
    protect,
    authorize('admin'),
    deleteComment
  );

module.exports = router;