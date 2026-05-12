const express = require('express');
const router = express.Router();

const analyticsController = require('../../modules/analytics/analytics.controller');
const authMiddleware = require('../../middleware/authMiddleware');

router.get(
  '/user',
  authMiddleware,
  analyticsController.userAnalytics
);

module.exports = router;