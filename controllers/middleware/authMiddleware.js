const jwt = require('jsonwebtoken');
require('dotenv').config();

const verifyToken = (req, res, next) => {
  // Get the token from the request header
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer <token>"

  if (!token) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }

  try {
    // Verify the token using your secret key
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Attach user info (id, role) to the request
    next(); // Move to the next function (the actual route)
  } catch (err) {
    return res.status(403).json({ message: 'Invalid or expired token.' });
  }
};
const verifyAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admins only.' });
  }
  next();
};

const verifyHospital = (req, res, next) => {
  if (req.user.role !== 'hospital') {
    return res.status(403).json({ message: 'Access denied. Hospitals only.' });
  }
  next();
};

const verifyDonor = (req, res, next) => {
  if (req.user.role !== 'donor') {
    return res.status(403).json({ message: 'Access denied. Donors only.' });
  }
  next();
};

module.exports = { verifyToken, verifyAdmin, verifyHospital, verifyDonor };