const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Ticket title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters']
    },
    description: {
      type: String,
      required: [true, 'Ticket description is required'],
      trim: true
    },
    status: {
      type: String,
      enum: {
        values: ['open', 'in_progress', 'resolved', 'closed'],
        message: '{VALUE} is not a valid status'
      },
      default: 'open',
      lowercase: true,
      trim: true
    },
    priority: {
      type: String,
      enum: {
        values: ['low', 'medium', 'high'],
        message: '{VALUE} is not a valid priority'
      },
      default: 'medium',
      lowercase: true,
      trim: true
    },
    category: {
      type: String,
      required: [true, 'Ticket category is required'],
      trim: true,
      default: 'General'
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Creator user reference (createdBy) is required'],
      index: true
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true
    },

    // SLA tracking fields
    slaDueDate: {
      type: Date,
      default: null
    },
    slaStatus: {
      type: String,
      enum: ['on_track', 'at_risk', 'overdue', 'completed'],
      default: 'on_track'
    },
    resolvedAt: {
      type: Date,
      default: null
    },

    attachments: [
      {
        url: {
          type: String,
          required: true
        },
        publicId: {
          type: String,
          default: null
        },
        fileName: {
          type: String,
          required: true
        },
        fileType: {
          type: String,
          required: true
        },
        fileSize: {
          type: Number,
          required: true
        }
      }
    ]

  },

  {
    timestamps: true
  }
);

// Compound index for filtering tickets by status and priority
ticketSchema.index({ status: 1, priority: 1 });

module.exports = mongoose.model('Ticket', ticketSchema);
