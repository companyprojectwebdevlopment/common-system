const express = require('express');
const router = express.Router();

const userController = require('../../modules/user/user.controller');
const authMiddleware = require('../../middleware/authMiddleware');
const roleMiddleware = require('../../middleware/roleMiddleware');

// 🔥 EXISTING (KEEP)
router.post('/assign', authMiddleware, roleMiddleware(1), userController.assignUser);

// 🔥 NEW (ADMIN ONLY - USERS LIST)
router.get('/all', authMiddleware, roleMiddleware(1), userController.getAllUsers);

router.post("/create",authMiddleware,roleMiddleware(1),userController.createUser);

module.exports = router;