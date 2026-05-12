const dashboardService = require('./dashboard.service');

// ADMIN
exports.adminDashboard = async (req, res) => {
  try {
    const data = await dashboardService.getAdminDashboard();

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

// USER
exports.userDashboard = async (req, res) => {
  try {
    const data = await dashboardService.getUserDashboard(req.user.id);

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