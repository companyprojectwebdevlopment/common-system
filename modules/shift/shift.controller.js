const shiftService = require('./shift.service');

exports.assignShift = async (req, res) => {
  try {
    await shiftService.assignShift(req.body);

    res.json({
      success: true,
      message: 'Shift assigned successfully'
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};