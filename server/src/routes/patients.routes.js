// src/routes/patients.routes.js
const express = require('express');
const router = express.Router();
const { authRequired } = require('../middleware/authMiddleware');

const {
  getAllPatients,
  getPatientById,
  createPatient,
  updatePatient,
  deletePatient,
  getPatientNotes,
  addPatientNote
} = require('../controllers/patients.controller');

// All routes here require auth
router.use(authRequired);

/*
========================================
 PATIENT ROUTES
========================================
*/

// List all patients
router.get('/', getAllPatients);

// Create new patient
router.post('/', createPatient);

// Get one patient
router.get('/:id', getPatientById);

// Update patient
router.put('/:id', updatePatient);

// Delete patient
router.delete('/:id', deletePatient);

/*
========================================
 NOTES ROUTES
========================================
*/

// Get notes for a patient
router.get('/:id/notes', getPatientNotes);

// Add note to patient
router.post('/:id/notes', addPatientNote);

module.exports = router;

