const express = require('express');
const router = express.Router();
const { createOrganRequest, getHospitalRequests } = require('../controllers/hospitalController');
const { verifyToken, verifyHospital } = require('../middleware/authMiddleware');

router.post('/request', verifyToken, verifyHospital, createOrganRequest);
router.get('/requests', verifyToken, verifyHospital, getHospitalRequests);

module.exports = router;