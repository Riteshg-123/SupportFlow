const express = require('express');
const router = express.Router();
const {
  createTicket,
  getAllTickets,
  getTicketById,
  updateTicket,
  deleteTicket,
  getTicketStats
} = require('../controllers/ticketController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, createTicket)
  .get(getAllTickets);

router.route('/stats')
  .get(getTicketStats);

router.route('/:id')
  .get(getTicketById)
  .put(protect, updateTicket)
  .patch(protect, updateTicket)
  .delete(protect, authorize('admin'), deleteTicket);

module.exports = router;
