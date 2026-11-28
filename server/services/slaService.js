
const cron = require('node-cron');
const Ticket = require('../models/Ticket');

// SLA targets in hours
const SLA_HOURS = {
  high: 8,
  medium: 24,
  low: 48
};

// Start automatic SLA monitoring
const startSlaMonitor = () => {

  // Run every minute
  cron.schedule('* * * * *', async () => {
    try {
      const now = new Date();

      // 1. Mark expired tickets as overdue
      const overdueResult = await Ticket.updateMany(
        {
          status: { $in: ['open', 'in_progress'] },
          slaDueDate: { $lte: now },
          slaStatus: { $ne: 'overdue' }
        },
        {
          $set: {
            slaStatus: 'overdue'
          }
        }
      );

      if (overdueResult.modifiedCount > 0) {
        console.log(
          `${overdueResult.modifiedCount} ticket(s) marked as overdue`
        );
      }

      // 2. Mark tickets approaching their SLA deadline as at risk
      for (const [priority, hours] of Object.entries(SLA_HOURS)) {

        // 25% of the original SLA duration
        const riskWindowMs = hours * 0.25 * 60 * 60 * 1000;

        const riskDeadline = new Date(
          now.getTime() + riskWindowMs
        );

        const riskResult = await Ticket.updateMany(
          {
            status: { $in: ['open', 'in_progress'] },
            priority,
            slaDueDate: {
              $gt: now,
              $lte: riskDeadline
            },
            slaStatus: 'on_track'
          },
          {
            $set: {
              slaStatus: 'at_risk'
            }
          }
        );

        if (riskResult.modifiedCount > 0) {
          console.log(
            `${riskResult.modifiedCount} ${priority} priority ticket(s) marked as at risk`
          );
        }
      }

    } catch (error) {
      console.error('SLA monitoring error:', error);
    }
  });

  console.log('SLA monitoring service started');
};

module.exports = startSlaMonitor;
