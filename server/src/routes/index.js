// src/routes/index.js
const express = require('express');
const router = express.Router();

// Health check
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'CareFlow API is running'
  });
});

// Auth routes
const authRouter = require('./auth.routes');
router.use('/auth', authRouter);

// Patients routes (protected)
const patientsRouter = require('./patients.routes');
router.use('/patients', patientsRouter);

module.exports = router;
