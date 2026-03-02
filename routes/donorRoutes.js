const express = require('express');
const router = express.Router();
const { getDonorProfile, updateDonorProfile } = require('../controllers/donorController');
const { verifyToken, verifyDonor } = require('../middleware/authMiddleware');

router.get('/profile', verifyToken, verifyDonor, getDonorProfile);
router.put('/profile', verifyToken, verifyDonor, updateDonorProfile);

module.exports = router;