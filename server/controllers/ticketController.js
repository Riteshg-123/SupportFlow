const mongoose = require('mongoose');
const Ticket = require('../models/Ticket');
const User = require('../models/User');
const Comment = require('../models/Comment');

// @desc    Create a new ticket
// @route   POST /api/tickets
// @access  Public
const createTicket = async (req, res) => {
  try {
    const { title, description, status, priority, category, createdBy, assignedTo } = req.body;

    if (!title || !description || !createdBy) {
      return res.status(400).json({
        status: 'fail',
        message: 'Please provide title, description, and createdBy user ID'
      });
    }

    if (!mongoose.Types.ObjectId.isValid(createdBy)) {
      return res.status(400).json({
        status: 'fail',
        message: 'Invalid createdBy user ID format'
      });
    }

    const creatorExists = await User.findById(createdBy);
    if (!creatorExists) {
      return res.status(404).json({
        status: 'fail',
        message: 'Creator user not found'
      });
    }

    if (assignedTo) {
      if (!mongoose.Types.ObjectId.isValid(assignedTo)) {
        return res.status(400).json({
          status: 'fail',
          message: 'Invalid assignedTo user ID format'
        });
      }
      const assigneeExists = await User.findById(assignedTo);
      if (!assigneeExists) {
        return res.status(404).json({
          status: 'fail',
          message: 'Assigned user not found'
        });
      }
    }

    const ticket = await Ticket.create({
      title,
      description,
      status,
      priority,
      category,
      createdBy,
      assignedTo: assignedTo || null
    });

    const populatedTicket = await Ticket.findById(ticket._id)
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role');

    return res.status(201).json({
      status: 'success',
      data: { ticket: populatedTicket }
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
      message: 'Server error while creating ticket',
      error: error.message
    });
  }
};

// @desc    Get all tickets
// @route   GET /api/tickets
// @access  Public
const getAllTickets = async (req, res) => {
  try {
    const { status, priority, category, createdBy, assignedTo } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (category) filter.category = category;
    if (createdBy && mongoose.Types.ObjectId.isValid(createdBy)) filter.createdBy = createdBy;
    if (assignedTo && mongoose.Types.ObjectId.isValid(assignedTo)) filter.assignedTo = assignedTo;

    const tickets = await Ticket.find(filter)
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      status: 'success',
      results: tickets.length,
      data: { tickets }
    });
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: 'Server error while fetching tickets',
      error: error.message
    });
  }
};

// @desc    Get ticket by ID
// @route   GET /api/tickets/:id
// @access  Public
const getTicketById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 'fail',
        message: 'Invalid ticket ID format'
      });
    }

    const ticket = await Ticket.findById(id)
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role');

    if (!ticket) {
      return res.status(404).json({
        status: 'fail',
        message: 'Ticket not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      data: { ticket }
    });
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: 'Server error while fetching ticket',
      error: error.message
    });
  }
};

// @desc    Update ticket status/priority/assignment/details
// @route   PUT/PATCH /api/tickets/:id
// @access  Public
const updateTicket = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 'fail',
        message: 'Invalid ticket ID format'
      });
    }

    const ticket = await Ticket.findById(id);
    if (!ticket) {
      return res.status(404).json({
        status: 'fail',
        message: 'Ticket not found'
      });
    }

    const { title, description, status, priority, category, assignedTo } = req.body;

    if (assignedTo !== undefined) {
      if (assignedTo !== null && assignedTo !== '') {
        if (!mongoose.Types.ObjectId.isValid(assignedTo)) {
          return res.status(400).json({
            status: 'fail',
            message: 'Invalid assignedTo user ID format'
          });
        }
        const assigneeExists = await User.findById(assignedTo);
        if (!assigneeExists) {
          return res.status(404).json({
            status: 'fail',
            message: 'Assigned user not found'
          });
        }
        ticket.assignedTo = assignedTo;
      } else {
        ticket.assignedTo = null;
      }
    }

    if (title !== undefined) ticket.title = title;
    if (description !== undefined) ticket.description = description;
    if (status !== undefined) ticket.status = status;
    if (priority !== undefined) ticket.priority = priority;
    if (category !== undefined) ticket.category = category;

    await ticket.save();

    const updatedTicket = await Ticket.findById(ticket._id)
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role');

    return res.status(200).json({
      status: 'success',
      data: { ticket: updatedTicket }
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
      message: 'Server error while updating ticket',
      error: error.message
    });
  }
};

// @desc    Delete ticket
// @route   DELETE /api/tickets/:id
// @access  Public
const deleteTicket = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 'fail',
        message: 'Invalid ticket ID format'
      });
    }

    const ticket = await Ticket.findByIdAndDelete(id);

    if (!ticket) {
      return res.status(404).json({
        status: 'fail',
        message: 'Ticket not found'
      });
    }

    // Delete associated comments
    await Comment.deleteMany({ ticket: id });

    return res.status(200).json({
      status: 'success',
      message: 'Ticket and associated comments deleted successfully'
    });
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: 'Server error while deleting ticket',
      error: error.message
    });
  }
};

// @desc    Get ticket summary statistics
// @route   GET /api/tickets/stats
// @access  Public
const getTicketStats = async (req, res) => {
  try {
    const totalTickets = await Ticket.countDocuments();
    const openTickets = await Ticket.countDocuments({ status: 'open' });
    const inProgressTickets = await Ticket.countDocuments({ status: 'in_progress' });
    const resolvedTickets = await Ticket.countDocuments({ status: 'resolved' });
    const closedTickets = await Ticket.countDocuments({ status: 'closed' });

    const priorityCounts = await Ticket.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);

    const priorityMap = {
      low: 0,
      medium: 0,
      high: 0,
      urgent: 0
    };

    priorityCounts.forEach(item => {
      if (item._id && Object.prototype.hasOwnProperty.call(priorityMap, item._id)) {
        priorityMap[item._id] = item.count;
      }
    });

    return res.status(200).json({
      status: 'success',
      data: {
        total: totalTickets,
        byStatus: {
          open: openTickets,
          in_progress: inProgressTickets,
          resolved: resolvedTickets,
          closed: closedTickets
        },
        byPriority: priorityMap
      }
    });
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: 'Server error while fetching ticket statistics',
      error: error.message
    });
  }
};

module.exports = {
  createTicket,
  getAllTickets,
  getTicketById,
  updateTicket,
  deleteTicket,
  getTicketStats
};
