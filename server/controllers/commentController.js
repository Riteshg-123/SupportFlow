const mongoose = require('mongoose');
const Comment = require('../models/Comment');
const Ticket = require('../models/Ticket');
const User = require('../models/User');

// @desc    Add comment to a ticket
// @route   POST /api/comments
// @access  Public
const addComment = async (req, res) => {
  try {
    const { ticket, user, message } = req.body;

    if (!ticket || !user || !message) {
      return res.status(400).json({
        status: 'fail',
        message: 'Please provide ticket, user, and message'
      });
    }

    if (!mongoose.Types.ObjectId.isValid(ticket)) {
      return res.status(400).json({
        status: 'fail',
        message: 'Invalid ticket ID format'
      });
    }

    if (!mongoose.Types.ObjectId.isValid(user)) {
      return res.status(400).json({
        status: 'fail',
        message: 'Invalid user ID format'
      });
    }

    const ticketExists = await Ticket.findById(ticket);
    if (!ticketExists) {
      return res.status(404).json({
        status: 'fail',
        message: 'Ticket not found'
      });
    }

    const userExists = await User.findById(user);
    if (!userExists) {
      return res.status(404).json({
        status: 'fail',
        message: 'User not found'
      });
    }

    const newComment = await Comment.create({
      ticket,
      user,
      message
    });

    const populatedComment = await Comment.findById(newComment._id)
      .populate('user', 'name email role');

    return res.status(201).json({
      status: 'success',
      data: { comment: populatedComment }
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        status: 'fail',
        message: error.message
      });
    }
    return res.status(500).json({
      status: 'error',
      message: 'Server error while adding comment',
      error: error.message
    });
  }
};

// @desc    Get comments for a ticket
// @route   GET /api/comments/ticket/:ticketId
// @access  Public
const getCommentsByTicket = async (req, res) => {
  try {
    const { ticketId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(ticketId)) {
      return res.status(400).json({
        status: 'fail',
        message: 'Invalid ticket ID format'
      });
    }

    const ticketExists = await Ticket.findById(ticketId);
    if (!ticketExists) {
      return res.status(404).json({
        status: 'fail',
        message: 'Ticket not found'
      });
    }

    const comments = await Comment.find({ ticket: ticketId })
      .populate('user', 'name email role')
      .sort({ createdAt: 1 });

    return res.status(200).json({
      status: 'success',
      results: comments.length,
      data: { comments }
    });
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: 'Server error while fetching comments',
      error: error.message
    });
  }
};

// @desc    Delete a comment
// @route   DELETE /api/comments/:id
// @access  Public
const deleteComment = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 'fail',
        message: 'Invalid comment ID format'
      });
    }

    const comment = await Comment.findByIdAndDelete(id);

    if (!comment) {
      return res.status(404).json({
        status: 'fail',
        message: 'Comment not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Comment deleted successfully'
    });
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: 'Server error while deleting comment',
      error: error.message
    });
  }
};

module.exports = {
  addComment,
  getCommentsByTicket,
  deleteComment
};
