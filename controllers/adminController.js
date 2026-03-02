const db = require('../config/db');

// Get all donors
const getAllDonors = (req, res) => {
  const query = 'SELECT users.id, users.name, users.email, donors.blood_type, donors.organs_to_donate, donors.status FROM users JOIN donors ON users.id = donors.user_id';
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ message: 'Database error.', error: err });
    res.status(200).json(results);
  });
};

// Get all organ requests
const getAllRequests = (req, res) => {
  const query = `
    SELECT or2.*, hospitals.hospital_name FROM organ_requests or2
    JOIN hospitals ON or2.hospital_id = hospitals.id`;
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ message: 'Database error.', error: err });
    res.status(200).json(results);
  });
};

// Update organ request status
const updateRequestStatus = (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const query = 'UPDATE organ_requests SET status = ? WHERE id = ?';
  db.query(query, [status, id], (err) => {
    if (err) return res.status(500).json({ message: 'Database error.', error: err });
    res.status(200).json({ message: 'Request status updated.' });
  });
};

module.exports = { getAllDonors, getAllRequests, updateRequestStatus };