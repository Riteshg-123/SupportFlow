const express = require('express');

const router = express.Router();


const {
  createTicket,
  getAllTickets,
  getTicketById,
  updateTicket,
  assignTicket,
  deleteTicket,
  getTicketStats,
  getAgentWorkload,
  downloadTicketAttachment,
  getTicketActivities
} = require('../controllers/ticketController');

const { protect, authorize } = require('../middleware/authMiddleware');

const upload = require('../middleware/uploadMiddleware');


// Create ticket
router.route('/')
  .post(
    protect,
    authorize('customer', 'agent', 'admin'),
    upload.array('attachments', 5),
    createTicket
  )
  .get(protect, authorize('customer', 'agent', 'admin'), getAllTickets);


// Ticket statistics
router.route('/stats')
  .get(protect, authorize('customer', 'agent', 'admin'), getTicketStats);

router.route('/:id/assign')
  .patch(protect, authorize('admin'), assignTicket);

router.get(
  "/workload",
  protect,
  authorize("admin"),
  getAgentWorkload
);

router.get(
  "/:id/attachments/:attachmentId",
  protect,
  authorize("customer", "agent", "admin"),
  downloadTicketAttachment
);

// Ticket activity history
router.get(
  '/:id/activities',
  protect,
  authorize('customer', 'agent', 'admin'),
  getTicketActivities
);

// Single ticket
router.route('/:id')
  .get(protect, authorize('customer', 'agent', 'admin'), getTicketById)

  .put(
    protect,
    authorize('agent', 'admin'),
    updateTicket
  )

  .patch(
    protect,
    authorize('agent', 'admin'),
    updateTicket
  )

  .delete(
    protect,
    authorize('admin'),
    deleteTicket
  );


module.exports = router;
