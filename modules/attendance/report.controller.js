const reportService = require('./report.service');

// DAILY REPORT
exports.dailyReport = async (req, res) => {
  try {
    const { date } = req.query;

    const data = await reportService.getDailyReport(date);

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

// MONTHLY REPORT
exports.monthlyReport = async (req, res) => {
  try {
    const { userId, month } = req.query;

    const data = await reportService.getMonthlyReport(userId, month);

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