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

// GET /api/patients  → list all patients
router.get('/', getAllPatients);

// GET /api/patients/:id → get single patient
router.get('/:id', getPatientById);

// POST /api/patients → create patient
router.post('/', createPatient);

// GET /api/patients/:id/notes
router.get('/:id/notes', getPatientNotes);

// POST /api/patients/:id/notes
router.post('/:id/notes', addPatientNote);

// PUT /api/patients/:id → update patient
router.put('/:id', updatePatient);

// DELETE /api/patients/:id → delete patient
router.delete('/:id', deletePatient);

/*
========================================
 NOTES ROUTES (optional, for detail screen)
========================================
*/

// GET /api/patients/:id/notes
router.get('/:id/notes', getPatientNotes);

// POST /api/patients/:id/notes
router.post('/:id/notes', addPatientNote);

module.exports = router;
