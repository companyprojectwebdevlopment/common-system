const authService = require('./auth.service');

// ========================
// SEND OTP
// ========================
exports.register = async (req, res) => {
  try {
    await authService.sendOtp(req.body);

    res.json({
      success: true,
      message: 'OTP sent to email'
    });

  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// ========================
// VERIFY OTP + REGISTER + AUTO LOGIN + PROFILE UPLOAD
// ========================
exports.verifyOtp = async (req, res) => {
  try {
        console.log("BODY:", req.body);
        console.log("FILES:", req.files);
    const payload = {
      ...req.body,

      // user profile image
      image: req.files?.image ? req.files.image[0].path : null,

      // organization logo
      logo: req.files?.logo ? req.files.logo[0].path : null
    };
      
    console.log("PAYLOAD:", payload);
    const result = await authService.verifyOtp(payload);

    res.json({
      success: true,
      message: result.message,

      token: result.token,
      user: result.user,

      ...(result.orgCode && { orgCode: result.orgCode })
    });

  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// ========================
// LOGIN
// ========================
exports.login = async (req, res) => {
  try {
    const result = await authService.loginUser(req.body);

    res.json({
      success: true,
      message: 'Login successful',

      token: result.token,
      user: result.user
    });

  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};