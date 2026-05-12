const express = require('express');
const router = express.Router();

const dashboardController = require('../../modules/dashboard/dashboard.controller');
const authMiddleware = require('../../middleware/authMiddleware');
const roleMiddleware = require('../../middleware/roleMiddleware');

// ADMIN
router.get(
  '/admin',
  authMiddleware,
  roleMiddleware(1),
  dashboardController.adminDashboard
);

// USER (IMPORTANT)
router.get(
  '/user',
  authMiddleware,
  dashboardController.userDashboard
);

module.exports = router;