const express = require('express');
const router = express.Router();

const reportController = require('../../modules/attendance/report.controller');
const authMiddleware = require('../../middleware/authMiddleware');
const roleMiddleware = require('../../middleware/roleMiddleware');

// Admin only
router.get(
  '/daily',
  authMiddleware,
  roleMiddleware(1),
  reportController.dailyReport
);

router.get(
  '/monthly',
  authMiddleware,
  roleMiddleware(1),
  reportController.monthlyReport
);

module.exports = router;