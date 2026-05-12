const db = require('../../config/db');

//  DAILY REPORT
exports.getDailyReport = async (date) => {
 const sql = `
  SELECT 
    u.name,
    u.custom_id,
    d.name AS department,
    a.check_in,
    a.check_out,
    COALESCE(a.status, 'absent') AS status
  FROM users u
  LEFT JOIN attendance a 
    ON u.id = a.user_id AND a.date = ?
  LEFT JOIN departments d 
    ON u.department_id = d.id
`;

  return new Promise((resolve, reject) => {
    db.query(sql, [date], (err, data) => {
      if (err) reject(err);
      else resolve(data);
    });
  });
};

// MONTHLY REPORT
exports.getMonthlyReport = async (userId, month) => {
  const sql = `
    SELECT 
      date,
      check_in,
      check_out,
      status,
      overtime_minutes
    FROM attendance
    WHERE user_id = ?
    AND DATE_FORMAT(date, '%Y-%m') = ?
    ORDER BY date ASC
  `;

  return new Promise((resolve, reject) => {
    db.query(sql, [userId, month], (err, data) => {
      if (err) reject(err);
      else resolve(data);
    });
  });
};