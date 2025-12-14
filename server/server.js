// server.js
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger.json');
const { initDb } = require('./src/config/db');
const apiRouter = require('./src/routes');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

/*
========================================
 CORS CONFIG (DESKTOP + MOBILE SAFE)
========================================
*/

// Allow browser DELETE requests with Authorization header
app.use(
  cors({
    origin: '*', // dev-friendly; lock down later if needed
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Explicitly handle preflight (OPTIONS) safely
// This avoids app.options('*') which crashed path-to-regexp in your setup
app.use((req, res, next) => {
  if (req.method === 'OPTIONS') {
    return cors()(req, res, () => res.sendStatus(204));
  }
  next();
});

/*
========================================
 MIDDLEWARE
========================================
*/
app.use(express.json());

/*
========================================
 API DOCS
========================================
*/
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

/*
========================================
 ROUTES
========================================
*/
app.use('/api', apiRouter);

// Root route
app.get('/', (req, res) => {
  res.send('CareFlow API – see /api-docs');
});

/*
========================================
 SERVER START
========================================
*/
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

