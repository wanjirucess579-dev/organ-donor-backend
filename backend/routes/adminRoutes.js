const express = require('express');
const router = express.Router();
const { getAllDonors, getAllRequests, updateRequestStatus } = require('../controllers/adminController');
const { verifyToken, verifyAdmin } = require('../middleware/authMiddleware');

router.get('/donors', verifyToken, verifyAdmin, getAllDonors);
router.get('/requests', verifyToken, verifyAdmin, getAllRequests);
router.put('/requests/:id', verifyToken, verifyAdmin, updateRequestStatus);

module.exports = router;