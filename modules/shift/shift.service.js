const db = require('../../config/db');

exports.assignShift = async ({ userId, shiftId, date }) => {
  const sql = `
    INSERT INTO shift_assignments (user_id, shift_id, date)
    VALUES (?, ?, ?)
  `;

  await new Promise((resolve, reject) => {
    db.query(sql, [userId, shiftId, date], (err) => {
      if (err) reject(err);
      else resolve();
    });
  });

  return true;
};