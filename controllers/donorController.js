const db = require('../config/db');

// Get donor profile
const getDonorProfile = (req, res) => {
  const userId = req.user.id;

  const query = 'SELECT * FROM donors WHERE user_id = ?';
  db.query(query, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: 'Database error.', error: err });
    if (results.length === 0) return res.status(404).json({ message: 'Donor profile not found.' });
    res.status(200).json(results[0]);
  });
};

// Create or update donor profile
const updateDonorProfile = (req, res) => {
  const userId = req.user.id;
  const { blood_type, organs_to_donate, medical_history } = req.body;

  const checkQuery = 'SELECT * FROM donors WHERE user_id = ?';
  db.query(checkQuery, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: 'Database error.', error: err });

    if (results.length === 0) {
      // Insert new donor profile
      const insertQuery = 'INSERT INTO donors (user_id, blood_type, organs_to_donate, medical_history) VALUES (?, ?, ?, ?)';
      db.query(insertQuery, [userId, blood_type, organs_to_donate, medical_history], (err) => {
        if (err) return res.status(500).json({ message: 'Error creating profile.', error: err });
        res.status(201).json({ message: 'Donor profile created successfully.' });
      });
    } else {
      // Update existing profile
      const updateQuery = 'UPDATE donors SET blood_type = ?, organs_to_donate = ?, medical_history = ? WHERE user_id = ?';
      db.query(updateQuery, [blood_type, organs_to_donate, medical_history, userId], (err) => {
        if (err) return res.status(500).json({ message: 'Error updating profile.', error: err });
        res.status(200).json({ message: 'Donor profile updated successfully.' });
      });
    }
  });
};

module.exports = { getDonorProfile, updateDonorProfile };