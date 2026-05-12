const express = require('express');
const router = express.Router();

const shiftController = require('../../modules/shift/shift.controller');
const authMiddleware = require('../../middleware/authMiddleware');
const roleMiddleware = require('../../middleware/roleMiddleware');

router.post(
  '/assign',
  authMiddleware,
  roleMiddleware(1), // only admin
  shiftController.assignShift
);

module.exports = router;