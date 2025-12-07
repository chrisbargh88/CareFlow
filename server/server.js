// server.js
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { initDb } = require('./src/config/db');
const apiRouter = require('./src/routes');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());

// Mount API routes under /api
app.use('/api', apiRouter);

// Root route
app.get('/', (req, res) => {
  res.send('CareFlow API – see /api/health');
});

// Start server after DB initialisation
async function startServer() {
  try {
    console.log('🔄 Initialising database connection...');
    await initDb();

    app.listen(PORT, () => {
      console.log(`🚀 CareFlow API listening on port ${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:');
    console.error(err);
    process.exit(1);
  }
}

startServer();
