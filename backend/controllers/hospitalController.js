const db = require('../config/db');

const resolveHospitalId = (userId, callback) => {
  const getHospitalQuery = 'SELECT id FROM hospitals WHERE user_id = ?';
  db.query(getHospitalQuery, [userId], (err, results) => {
    if (err) return callback(err);
    if (results.length > 0) return callback(null, results[0].id);

    const getUserQuery = 'SELECT name FROM users WHERE id = ?';
    db.query(getUserQuery, [userId], (userErr, userResults) => {
      if (userErr) return callback(userErr);
      if (userResults.length === 0) {
        return callback(new Error('User not found for hospital profile.'));
      }

      const hospitalName = userResults[0].name || `Hospital ${userId}`;
      const createHospitalQuery = 'INSERT INTO hospitals (user_id, hospital_name) VALUES (?, ?)';
      db.query(createHospitalQuery, [userId, hospitalName], (createErr, createResult) => {
        if (createErr) return callback(createErr);
        return callback(null, createResult.insertId);
      });
    });
  });
};

// Submit organ request
const createOrganRequest = (req, res) => {
  const { organ_needed, blood_type, urgency } = req.body;
  const userId = req.user.id;

  resolveHospitalId(userId, (err, hospitalId) => {
    if (err) return res.status(500).json({ message: 'Database error.', error: err });
    const insertQuery = 'INSERT INTO organ_requests (hospital_id, organ_needed, blood_type, urgency, status) VALUES (?, ?, ?, ?, "pending")';
    db.query(insertQuery, [hospitalId, organ_needed, blood_type, urgency], (err) => {
      if (err) return res.status(500).json({ message: 'Error creating request.', error: err });
      res.status(201).json({ message: 'Organ request submitted successfully.' });
    });
  });
};

// Get all requests for a hospital
const getHospitalRequests = (req, res) => {
  const userId = req.user.id;

  const query = `
    SELECT or2.* FROM organ_requests or2
    JOIN hospitals h ON or2.hospital_id = h.id
    WHERE h.user_id = ?`;
  db.query(query, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: 'Database error.', error: err });
    res.status(200).json(results);
  });
};

module.exports = { createOrganRequest, getHospitalRequests };
