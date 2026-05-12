const attendanceService = require('./attendance.service');

// CHECK-IN
exports.checkIn = async (req, res) => {
  try {
    const status = await attendanceService.checkIn(req.user.id);

    res.json({
      success: true,
      message: 'Check-in successful',
      status
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// CHECK-OUT
exports.checkOut = async (req, res) => {
  try {
    const result = await attendanceService.checkOut(req.user.id);

    res.json({
      success: true,
      message: 'Check-out successful',
      data: result
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};