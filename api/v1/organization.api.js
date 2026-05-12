const express = require("express");
const router = express.Router();

const controller = require("../../modules/organization/organization.controller");
const authMiddleware = require("../../middleware/authMiddleware");

// CREATE (admin)
router.post("/create", authMiddleware, controller.createOrganization);

// JOIN (user)
router.post("/join", authMiddleware, controller.joinOrganization);

module.exports = router;