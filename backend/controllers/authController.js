const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const ensureAdminAccount = () => {
  const adminName = process.env.ADMIN_NAME || 'System Admin';
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@lifelink.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';

  const checkQuery = 'SELECT id FROM users WHERE email = ? LIMIT 1';
  db.query(checkQuery, [adminEmail], (checkErr, results) => {
    if (checkErr) {
      console.error('Admin bootstrap check failed:', checkErr.message);
      return;
    }

    if (results.length > 0) {
      return;
    }

    const hashedPassword = bcrypt.hashSync(adminPassword, 10);
    const insertQuery = 'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)';

    db.query(insertQuery, [adminName, adminEmail, hashedPassword, 'admin'], (insertErr) => {
      if (insertErr) {
        console.error('Admin bootstrap insert failed:', insertErr.message);
        return;
      }

      console.log(`Default admin ready: ${adminEmail}`);
    });
  });
};

// REGISTER
const register = (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ message: 'All fields are required.' });
  }

  // Check if email already exists
  const checkQuery = 'SELECT * FROM users WHERE email = ?';
  db.query(checkQuery, [email], (err, results) => {
    if (err) return res.status(500).json({ message: 'Database error.', error: err });
    if (results.length > 0) return res.status(400).json({ message: 'Email already registered.' });

    // Hash the password
    const hashedPassword = bcrypt.hashSync(password, 10);

    const insertQuery = 'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)';
    db.query(insertQuery, [name, email, hashedPassword, role], (err, result) => {
      if (err) return res.status(500).json({ message: 'Error registering user.', error: err });
      res.status(201).json({ message: 'User registered successfully.' });
    });
  });
};

// LOGIN
const login = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  const query = 'SELECT * FROM users WHERE email = ?';
  db.query(query, [email], (err, results) => {
    if (err) return res.status(500).json({ message: 'Database error.', error: err });
    if (results.length === 0) return res.status(404).json({ message: 'User not found.' });

    const user = results[0];

    // Compare password
    const isMatch = bcrypt.compareSync(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials.' });

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(200).json({
      message: 'Login successful.',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  });
};

module.exports = { register, login, ensureAdminAccount };
