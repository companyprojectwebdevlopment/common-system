const express = require('express');
const router = express.Router();
const authController = require('../../modules/auth/auth.controller');
const upload = require('../../middleware/uploadMiddleware');

router.post('/register', authController.register);
router.post('/verify-otp',upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'logo', maxCount: 1 }
  ]),
  authController.verifyOtp
);
router.post('/login', authController.login);




module.exports = router;