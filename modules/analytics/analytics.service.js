const db = require('../../config/db');

exports.getUserAnalytics = async (userId) => {
  const month = new Date().toISOString().slice(0, 7);

  const data = await new Promise((res, rej) => {
    db.query(
      `
      SELECT 
        COUNT(*) as totalDays,
        SUM(CASE WHEN status='present' THEN 1 ELSE 0 END) as presentDays,
        SUM(CASE WHEN status='late' THEN 1 ELSE 0 END) as lateDays,
        SUM(CASE WHEN status='half-day' THEN 1 ELSE 0 END) as halfDays
      FROM attendance
      WHERE user_id=? AND DATE_FORMAT(date, '%Y-%m')=?
      `,
      [userId, month],
      (err, result) => {
        if (err) rej(err);
        else res(result[0]);
      }
    );
  });

  const attendancePercent = data.totalDays
    ? ((data.presentDays + data.lateDays) / data.totalDays) * 100
    : 0;

  return {
    ...data,
    attendancePercent: Math.round(attendancePercent)
  };
};