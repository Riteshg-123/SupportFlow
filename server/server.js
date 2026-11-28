const dotenv = require('dotenv');
dotenv.config();

const dns = require('dns');
dns.setServers(['8.8.8.8']);

const app = require('./app');
const connectDB = require('./config/db');

const startSlaMonitor = require('./services/slaService');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    // Start automatic SLA monitoring
    startSlaMonitor();

    app.listen(PORT, () => {
      console.log(`SupportFlow server running on port ${PORT}`);
    });

  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
