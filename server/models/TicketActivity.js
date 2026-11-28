
const mongoose = require("mongoose");

const ticketActivitySchema = new mongoose.Schema(
  {
    ticket: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ticket",
      required: true
    },

    action: {
      type: String,
      enum: [
        "created",
        "assigned",
        "status_updated",
        "comment_added",
        "resolved",
        "closed"
      ],
      required: true
    },

    description: {
      type: String,
      required: true
    },

    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  {
    timestamps: true
  }
);

ticketActivitySchema.index({ ticket: 1, createdAt: -1 });

module.exports = mongoose.model(
  "TicketActivity",
  ticketActivitySchema
);
