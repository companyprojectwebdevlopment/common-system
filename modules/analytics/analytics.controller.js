const analyticsService = require('./analytics.service');

exports.userAnalytics = async (req, res) => {
  try {
    const data = await analyticsService.getUserAnalytics(req.user.id);

    res.json({
      success: true,
      data
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};