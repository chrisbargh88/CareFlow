// src/controllers/patients.controller.js
const { getDb } = require('../config/db');

/**
 * GET /api/patients
 * Returns all patients in the triage queue.
 */
async function getAllPatients(req, res) {
  try {
    const db = getDb();
    const [rows] = await db.query(
      'SELECT id, name, room, status, priority, created_at FROM patients ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error('Error in getAllPatients:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
}

/**
 * GET /api/patients/:id
 * Returns a single patient by ID.
 */
async function getPatientById(req, res) {
  const { id } = req.params;

  try {
    const db = getDb();
    const [rows] = await db.query(
      'SELECT id, name, room, status, priority, created_at FROM patients WHERE id = ?',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Patient not found.' });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error('Error in getPatientById:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
}

/**
 * POST /api/patients
 * Body: { name, room, status, priority }
 */
async function createPatient(req, res) {
  const { name, room, status, priority } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Patient name is required.' });
  }

  const safeStatus = (status && status.trim()) || 'Waiting';
  const safePriority = (priority && priority.trim()) || 'Cat 3';

  try {
    const db = getDb();
    const [result] = await db.query(
      'INSERT INTO patients (name, room, status, priority) VALUES (?, ?, ?, ?)',
      [name.trim(), room || null, safeStatus, safePriority]
    );

    res.status(201).json({
      message: 'Patient created successfully.',
      patientId: result.insertId,
    });
  } catch (err) {
    console.error('Error in createPatient:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
}

/**
 * PUT /api/patients/:id
 * Body: { name?, room?, status?, priority? }
 */
async function updatePatient(req, res) {
  const { id } = req.params;
  const { name, room, status, priority } = req.body;

  try {
    const db = getDb();

    // Check if patient exists
    const [existingRows] = await db.query(
      'SELECT id FROM patients WHERE id = ?',
      [id]
    );
    if (existingRows.length === 0) {
      return res.status(404).json({ error: 'Patient not found.' });
    }

    // Build dynamic update
    const fields = [];
    const values = [];

    if (name !== undefined) {
      fields.push('name = ?');
      values.push(name);
    }
    if (room !== undefined) {
      fields.push('room = ?');
      values.push(room);
    }
    if (status !== undefined) {
      fields.push('status = ?');
      values.push(status);
    }
    if (priority !== undefined) {
      fields.push('priority = ?');
      values.push(priority);
    }

    if (fields.length === 0) {
      return res.status(400).json({ error: 'No fields to update.' });
    }

    values.push(id);

    const sql = `UPDATE patients SET ${fields.join(', ')} WHERE id = ?`;
    await db.query(sql, values);

    res.json({ message: 'Patient updated successfully.' });
  } catch (err) {
    console.error('Error in updatePatient:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
}

/**
 * DELETE /api/patients/:id
 * Also deletes any associated notes first.
 */
async function deletePatient(req, res) {
  const { id } = req.params;
  console.log('>> DELETE /api/patients/:id hit with id =', id);

  try {
    const db = getDb();

    // First delete notes for this patient (safe even if FK already cascades)
    await db.query('DELETE FROM patient_notes WHERE patient_id = ?', [id]);

    // Then delete the patient
    const [result] = await db.query('DELETE FROM patients WHERE id = ?', [id]);

    // ✅ Log AFTER result exists
    console.log('   MySQL patient delete result:', result);

    if (!result || result.affectedRows === 0) {
      return res.status(404).json({ error: 'Patient not found.' });
    }

    res.json({ message: 'Patient deleted successfully.' });
  } catch (err) {
    console.error('Error in deletePatient:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
}

/**
 * GET /api/patients/:id/notes
 * Returns all notes for a patient.
 */
async function getPatientNotes(req, res) {
  const { id } = req.params;

  try {
    const db = getDb();
    const [rows] = await db.query(
      'SELECT id, patient_id, content, created_at FROM patient_notes WHERE patient_id = ? ORDER BY created_at DESC',
      [id]
    );

    res.json(rows);
  } catch (err) {
    console.error('Error in getPatientNotes:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
}

/**
 * POST /api/patients/:id/notes
 * Body: { content }
 */
async function addPatientNote(req, res) {
  const { id } = req.params;
  const { content } = req.body;

  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'Note content is required.' });
  }

  try {
    const db = getDb();

    // Ensure patient exists (nice for errors)
    const [patientRows] = await db.query(
      'SELECT id FROM patients WHERE id = ?',
      [id]
    );
    if (patientRows.length === 0) {
      return res.status(404).json({ error: 'Patient not found.' });
    }

    const [result] = await db.query(
      'INSERT INTO patient_notes (patient_id, content) VALUES (?, ?)',
      [id, content.trim()]
    );

    const [rows] = await db.query(
      'SELECT id, patient_id, content, created_at FROM patient_notes WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('Error in addPatientNote:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
}

module.exports = {
  getAllPatients,
  getPatientById,
  createPatient,
  updatePatient,
  deletePatient,
  getPatientNotes,
  addPatientNote,
};



