const express = require('express');
const router = express.Router();

const attendanceController = require('../../modules/attendance/attendance.controller');
const authMiddleware = require('../../middleware/authMiddleware');
const roleMiddleware = require('../../middleware/roleMiddleware');

router.post('/check-in', authMiddleware, roleMiddleware(2, 3, 4), attendanceController.checkIn);
router.post('/check-out', authMiddleware, roleMiddleware(2, 3, 4), attendanceController.checkOut);

module.exports = router;