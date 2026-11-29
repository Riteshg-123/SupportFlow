const mongoose = require('mongoose');
const Ticket = require('../models/Ticket');
const User = require('../models/User');
const Comment = require('../models/Comment');
const TicketActivity = require('../models/TicketActivity');
const path = require('path');
const cloudinary = require('../config/cloudinary');

// SLA resolution time based on ticket priority
const SLA_HOURS = {
  high: 8,
  medium: 24,
  low: 48
};

// @desc    Create a new ticket
// @route   POST /api/tickets
// @access  Private
const createTicket = async (req, res) => {
  try {
    const {
      title,
      description,
      status,
      priority,
      category
    } = req.body;

    const selectedPriority = (priority || 'medium').toLowerCase();

    const slaDueDate = new Date(
      Date.now() + SLA_HOURS[selectedPriority] * 60 * 60 * 1000
    );

    if (!title || !description) {
      return res.status(400).json({
        status: 'fail',
        message: 'Please provide title and description'
      });
    }

    // Convert uploaded files into attachment metadata
    const attachments = (req.files || []).map((file) => ({
      url: file.path,
      publicId: file.filename,
      fileName: file.originalname,
      fileType: file.mimetype,
      fileSize: file.size
    }));

    const ticket = await Ticket.create({
      title,
      description,
      status,
      priority: selectedPriority,
      category,
      createdBy: req.user._id,
      assignedTo: null,
      attachments,

      // SLA tracking
      slaDueDate,
      slaStatus: 'on_track',
      resolvedAt: null
    });

    // Record ticket creation activity
    try {
      await TicketActivity.create({
        ticket: ticket._id,
        action: 'created',
        description: 'Ticket was created',
        performedBy: req.user._id
      });
    } catch (activityError) {
      console.error('Ticket creation activity error:', activityError);
    }

    const populatedTicket = await Ticket.findById(ticket._id)
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role');

    return res.status(201).json({
      status: 'success',
      data: { ticket: populatedTicket }
    });

  } catch (error) {

    // Remove uploaded files from Cloudinary if ticket creation fails
    if (req.files && req.files.length > 0) {
      await Promise.all(
        req.files.map(async (file) => {
          try {
            const resourceType = file.path.includes('/raw/upload/')
              ? 'raw'
              : 'image';

            await cloudinary.uploader.destroy(file.filename, {
              resource_type: resourceType
            });
          } catch (cleanupError) {
            console.error('Cloudinary cleanup error:', cleanupError.message);
          }
        })
      );
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        status: 'fail',
        message: error.message
      });
    }

    console.error('Create ticket error:', error);

    return res.status(500).json({
      status: 'error',
      message: 'Server error while creating ticket',
      error: error.message
    });
  }
};


// @desc    Get tickets based on user role
// @route   GET /api/tickets
// @access  Private
const getAllTickets = async (req, res) => {
  try {
    const {
      status,
      priority,
      category,
      createdBy,
      assignedTo
    } = req.query;

    const filter = {};

    // Customer can see only tickets created by themselves
    if (req.user.role === 'customer') {
      filter.createdBy = req.user._id;
    }

    // Agent can see only tickets assigned to themselves
    else if (req.user.role === 'agent') {
      filter.assignedTo = req.user._id;
    }

    // Admin can see all tickets
    // No ownership filter needed

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (category) filter.category = category;

    // Only admin can use custom createdBy / assignedTo filters
    if (req.user.role === 'admin') {

      if (
        createdBy &&
        mongoose.Types.ObjectId.isValid(createdBy)
      ) {
        filter.createdBy = createdBy;
      }

      if (
        assignedTo &&
        mongoose.Types.ObjectId.isValid(assignedTo)
      ) {
        filter.assignedTo = assignedTo;
      }
    }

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

    if (req.user.role === 'customer') {

      if (
        ticket.createdBy._id.toString() !==
        req.user._id.toString()
      ) {
        return res.status(403).json({
          status: 'fail',
          message: 'You can only access your own tickets'
        });
      }
    }

    if (req.user.role === 'agent') {

      if (
        !ticket.assignedTo ||
        ticket.assignedTo._id.toString() !==
        req.user._id.toString()
      ) {
        return res.status(403).json({
          status: 'fail',
          message: 'You can only access tickets assigned to you'
        });
      }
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


// @desc    Assign ticket to an agent
// @route   PATCH /api/tickets/:id/assign
// @access  Admin
const assignTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const { assignedTo } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 'fail',
        message: 'Invalid ticket ID format'
      });
    }

    if (!assignedTo || !mongoose.Types.ObjectId.isValid(assignedTo)) {
      return res.status(400).json({
        status: 'fail',
        message: 'Please provide a valid agent ID'
      });
    }

    const ticket = await Ticket.findById(id);

    if (!ticket) {
      return res.status(404).json({
        status: 'fail',
        message: 'Ticket not found'
      });
    }

    const agent = await User.findById(assignedTo);

    if (!agent) {
      return res.status(404).json({
        status: 'fail',
        message: 'Agent not found'
      });
    }

    if (agent.role !== 'agent') {
      return res.status(400).json({
        status: 'fail',
        message: 'Selected user is not an agent'
      });
    }

    const previousAgentId = ticket.assignedTo
      ? ticket.assignedTo.toString()
      : null;

    const newAgentId = agent._id.toString();

    ticket.assignedTo = agent._id;

    await ticket.save();

    // Record assignment only when the agent changes
    if (previousAgentId !== newAgentId) {
      try {
        await TicketActivity.create({
          ticket: ticket._id,
          action: 'assigned',
          description: `Ticket assigned to ${agent.name}`,
          performedBy: req.user._id,
          metadata: {
            previousAgent: previousAgentId,
            newAgent: newAgentId,
            agentName: agent.name
          }
        });
      } catch (activityError) {
        console.error('Ticket assignment activity error:', activityError);
      }
    }

    const updatedTicket = await Ticket.findById(ticket._id)
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role');

    return res.status(200).json({
      status: 'success',
      message: 'Ticket assigned successfully',
      data: { ticket: updatedTicket }
    });

  } catch (error) {
    console.error('Assign ticket error:', error);

    return res.status(500).json({
      status: 'error',
      message: 'Server error while assigning ticket',
      error: error.message
    });
  }
};



// @desc    Update ticket status/priority/assignment/details
// @route   PUT/PATCH /api/tickets/:id
// @access  Private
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

    const {
      title,
      description,
      status,
      priority,
      category
    } = req.body;

    // Save previous status before updating
    const previousStatus = ticket.status;

    if (title !== undefined) ticket.title = title;
    if (description !== undefined) ticket.description = description;
    if (status !== undefined) ticket.status = status;
    if (priority !== undefined) ticket.priority = priority;
    if (category !== undefined) ticket.category = category;

    // SLA tracking
    if (status !== undefined && previousStatus !== ticket.status) {

      // Ticket resolved or closed
      if (['resolved', 'closed'].includes(ticket.status)) {
        ticket.resolvedAt = new Date();
        ticket.slaStatus = 'completed';
      }

      // Ticket reopened
      else {
        ticket.resolvedAt = null;

        if (ticket.slaDueDate && ticket.slaDueDate <= new Date()) {
          ticket.slaStatus = 'overdue';
        } else {
          ticket.slaStatus = 'on_track';
        }
      }
    }

    await ticket.save();

    // Record status change activity
    if (status !== undefined && previousStatus !== ticket.status) {
      let action = 'status_updated';

      if (ticket.status === 'resolved') {
        action = 'resolved';
      } else if (ticket.status === 'closed') {
        action = 'closed';
      }

      try {
        await TicketActivity.create({
          ticket: ticket._id,
          action,
          description: `Status changed from ${previousStatus} to ${ticket.status}`,
          performedBy: req.user._id,
          metadata: {
            previousStatus,
            newStatus: ticket.status
          }
        });
      } catch (activityError) {
        console.error('Ticket status activity error:', activityError);
      }
    }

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

    console.error('Update ticket error:', error);

    return res.status(500).json({
      status: 'error',
      message: 'Server error while updating ticket',
      error: error.message
    });
  }
};


const deleteTicket = async (req, res) => {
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

    // Delete associated attachments from Cloudinary
    const cleanupResults = await Promise.allSettled(
      ticket.attachments
        .filter((attachment) => attachment.publicId)
        .map((attachment) => {
          const resourceType = attachment.url.includes('/raw/upload/')
            ? 'raw'
            : 'image';

          return cloudinary.uploader.destroy(
            attachment.publicId,
            { resource_type: resourceType }
          );
        })
    );

    cleanupResults.forEach((result) => {
      if (result.status === 'rejected') {
        console.error(
          'Cloudinary attachment deletion error:',
          result.reason.message
        );
      }
    });

    // Delete ticket
    await Ticket.findByIdAndDelete(id);

    // Delete associated comments
    await Comment.deleteMany({ ticket: id });

    return res.status(200).json({
      status: 'success',
      message: 'Ticket, attachments and associated comments deleted successfully'
    });

  } catch (error) {
    console.error('Delete ticket error:', error);

    return res.status(500).json({
      status: 'error',
      message: 'Server error while deleting ticket',
      error: error.message
    });
  }
};


// @desc    Get ticket summary statistics
// @route   GET /api/tickets/stats
// @access  Customer, Agent, Admin
const getTicketStats = async (req, res) => {
  try {
    let filter = {};

    // Customer → only their own tickets
    if (req.user.role === 'customer') {
      filter.createdBy = req.user._id;
    }

    // Agent → only tickets assigned to them
    if (req.user.role === 'agent') {
      filter.assignedTo = req.user._id;
    }

    // Admin → all tickets
    // No filter required

    const totalTickets = await Ticket.countDocuments(filter);

    const openTickets = await Ticket.countDocuments({
      ...filter,
      status: 'open'
    });

    const inProgressTickets = await Ticket.countDocuments({
      ...filter,
      status: 'in_progress'
    });

    const resolvedTickets = await Ticket.countDocuments({
      ...filter,
      status: 'resolved'
    });

    const closedTickets = await Ticket.countDocuments({
      ...filter,
      status: 'closed'
    });

    // SLA statistics
    const onTrackTickets = await Ticket.countDocuments({
      ...filter,
      slaStatus: 'on_track'
    });

    const atRiskTickets = await Ticket.countDocuments({
      ...filter,
      slaStatus: 'at_risk'
    });

    const overdueTickets = await Ticket.countDocuments({
      ...filter,
      slaStatus: 'overdue'
    });

    const completedSlaTickets = await Ticket.countDocuments({
      ...filter,
      slaStatus: 'completed'
    });

    const priorityCounts = await Ticket.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 }
        }
      }
    ]);

    const priorityMap = {
      low: 0,
      medium: 0,
      high: 0
    };

    priorityCounts.forEach((item) => {
      if (
        item._id &&
        Object.prototype.hasOwnProperty.call(priorityMap, item._id)
      ) {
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
        byPriority: priorityMap,

        bySLA: {
          onTrack: onTrackTickets,
          atRisk: atRiskTickets,
          overdue: overdueTickets,
          completed: completedSlaTickets
        }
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


const getAgentWorkload = async (req, res) => {
  try {
    const agents = await User.find({ role: "agent" })
      .select("_id name email")
      .sort({ name: 1 });

    const workload = await Promise.all(
      agents.map(async (agent) => {
        const [total, open, inProgress, resolved] =
          await Promise.all([
            Ticket.countDocuments({
              assignedTo: agent._id,
            }),
            Ticket.countDocuments({
              assignedTo: agent._id,
              status: "open",
            }),
            Ticket.countDocuments({
              assignedTo: agent._id,
              status: "in_progress",
            }),
            Ticket.countDocuments({
              assignedTo: agent._id,
              status: "resolved",
            }),
          ]);

        return {
          _id: agent._id,
          name: agent.name,
          email: agent.email,
          total,
          open,
          inProgress,
          resolved,
        };
      })
    );

    return res.status(200).json({
      status: "success",
      results: workload.length,
      data: { workload },
    });
  } catch (error) {
    return res.status(500).json({
      status: "error",
      message: "Server error while fetching agent workload",
    });
  }
};

const downloadTicketAttachment = async (req, res) => {
  try {
    const { id, attachmentId } = req.params;

    const ticket = await Ticket.findById(id);

    if (!ticket) {
      return res.status(404).json({
        status: "fail",
        message: "Ticket not found"
      });
    }

    // Check user authorization
    const userId = req.user._id.toString();

    const isAdmin = req.user.role === "admin";
    const isOwner = ticket.createdBy.toString() === userId;
    const isAssignedAgent =
      ticket.assignedTo?.toString() === userId;

    if (!isAdmin && !isOwner && !isAssignedAgent) {
      return res.status(403).json({
        status: "fail",
        message: "You are not authorized to access this attachment"
      });
    }

    // Find attachment using its MongoDB subdocument ID
    const attachment = ticket.attachments.id(attachmentId);

    if (!attachment) {
      return res.status(404).json({
        status: "fail",
        message: "Attachment not found"
      });
    }

    // Redirect to Cloudinary for uploaded cloud files
    if (attachment.url.startsWith("https://")) {
      return res.redirect(attachment.url);
    }

    // Support older locally stored attachments
    const safeFilename = path.basename(attachment.url);
    const uploadDirectory = path.resolve(__dirname, "../uploads");
    const filePath = path.resolve(uploadDirectory, safeFilename);

    if (!filePath.startsWith(uploadDirectory + path.sep)) {
      return res.status(400).json({
        status: "fail",
        message: "Invalid attachment path"
      });
    }

    return res.download(filePath, attachment.fileName, (error) => {
      if (error && !res.headersSent) {
        console.error("Attachment download error:", error);

        res.status(404).json({
          status: "fail",
          message: "Unable to download attachment"
        });
      }
    });

  } catch (error) {
    console.error("Download attachment error:", error);

    return res.status(500).json({
      status: "error",
      message: "Server error while downloading attachment"
    });
  }
};



    // @desc    Get activity history for a ticket
    // @route   GET /api/tickets/:id/activities
    // @access  Protected
    const getTicketActivities = async (req, res) => {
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

        const userId = req.user._id.toString();

        const isAdmin = req.user.role === 'admin';

        const isOwner =
          ticket.createdBy.toString() === userId;

        const isAssignedAgent =
          ticket.assignedTo?.toString() === userId;

        if (!isAdmin && !isOwner && !isAssignedAgent) {
          return res.status(403).json({
            status: 'fail',
            message: 'You are not authorized to view this activity history'
          });
        }

        const activities = await TicketActivity.find({
          ticket: ticket._id
        })
          .populate('performedBy', 'name email role')
          .sort({ createdAt: 1 });

        return res.status(200).json({
          status: 'success',
          results: activities.length,
          data: { activities }
        });

      } catch (error) {
        console.error('Get ticket activities error:', error);

        return res.status(500).json({
          status: 'error',
          message: 'Server error while fetching ticket activities',
          error: error.message
        });
      }
    };


module.exports = {
  createTicket,
  getAllTickets,
  getTicketById,
  assignTicket,
  updateTicket,
  deleteTicket,
  getTicketStats,
  getAgentWorkload,
  downloadTicketAttachment,
  getTicketActivities
};
