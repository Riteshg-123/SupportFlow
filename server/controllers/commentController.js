const mongoose = require('mongoose');
const Comment = require('../models/Comment');
const Ticket = require('../models/Ticket');
const TicketActivity = require('../models/TicketActivity');


// @desc    Add comment to a ticket
// @route   POST /api/comments
// @access  Protected - Customer, Agent, Admin
const addComment = async (req, res) => {
  try {
    const { ticket, message } = req.body;

    if (!ticket || !message || !message.trim()) {
      return res.status(400).json({
        status: 'fail',
        message: 'Please provide ticket and message'
      });
    }

    if (!mongoose.Types.ObjectId.isValid(ticket)) {
      return res.status(400).json({
        status: 'fail',
        message: 'Invalid ticket ID format'
      });
    }

    const ticketExists = await Ticket.findById(ticket);

    if (!ticketExists) {
      return res.status(404).json({
        status: 'fail',
        message: 'Ticket not found'
      });
    }

    // Customer can comment only on their own ticket
    if (
      req.user.role === 'customer' &&
      ticketExists.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        status: 'fail',
        message: 'You can only comment on your own tickets'
      });
    }

    // Agent can comment only on tickets assigned to them
    if (
      req.user.role === 'agent' &&
      (!ticketExists.assignedTo ||
        ticketExists.assignedTo.toString() !== req.user._id.toString())
    ) {
      return res.status(403).json({
        status: 'fail',
        message: 'You can only comment on tickets assigned to you'
      });
    }

    const newComment = await Comment.create({
      ticket,
      user: req.user._id,
      message: message.trim()
    });

    // Record comment activity
    try {
      await TicketActivity.create({
        ticket: ticketExists._id,
        action: 'comment_added',
        description: 'Added a comment',
        performedBy: req.user._id,
        metadata: {
          commentId: newComment._id
        }
      });
    } catch (activityError) {
      console.error('Comment activity error:', activityError);
    }

    const populatedComment = await Comment.findById(newComment._id)
      .populate('user', 'name email role');

    return res.status(201).json({
      status: 'success',
      message: 'Comment added successfully',
      data: { comment: populatedComment }
    });

  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        status: 'fail',
        message: error.message
      });
    }

    console.error('Add comment error:', error);

    return res.status(500).json({
      status: 'error',
      message: 'Server error while adding comment',
      error: error.message
    });
  }
};



// @desc    Get comments for a ticket
// @route   GET /api/comments/ticket/:ticketId
// @access  Protected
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

    // Customer can view comments only on their own ticket
    if (
      req.user.role === 'customer' &&
      ticketExists.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        status: 'fail',
        message: 'You can only view comments on your own tickets'
      });
    }

    // Agent can view comments only on tickets assigned to them
    if (
      req.user.role === 'agent' &&
      (!ticketExists.assignedTo ||
        ticketExists.assignedTo.toString() !== req.user._id.toString())
    ) {
      return res.status(403).json({
        status: 'fail',
        message: 'You can only view comments on tickets assigned to you'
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
// @access  Admin
const deleteComment = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 'fail',
        message: 'Invalid comment ID format'
      });
    }

    const comment = await Comment.findById(id);

    if (!comment) {
      return res.status(404).json({
        status: 'fail',
        message: 'Comment not found'
      });
    }

    await Comment.findByIdAndDelete(id);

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
