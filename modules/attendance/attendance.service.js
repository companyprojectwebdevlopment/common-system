const db = require('../../config/db');
const { calculateMinutes } = require('../../services/common/calculation.service');

const FULL_DAY_MINUTES = 8 * 60;
const HALF_DAY_MINUTES = 4 * 60;

const getToday = () => new Date().toISOString().split('T')[0];

const getAssignedShift = async (userId, date) => {
  const shiftSql = `
    SELECT sa.shift_id, s.start_time, s.end_time
    FROM shift_assignments sa
    JOIN shifts s ON sa.shift_id = s.id
    WHERE sa.user_id = ? AND sa.date = ?
    LIMIT 1
  `;

  return new Promise((resolve, reject) => {
    db.query(shiftSql, [userId, date], (err, data) => {
      if (err) reject(err);
      else resolve(data[0]);
    });
  });
};

// CHECK-IN
exports.checkIn = async (userId) => {
  const today = getToday();

  const shift = await getAssignedShift(userId, today);
  if (!shift) throw new Error('No shift assigned for today');

  const existing = await new Promise((resolve, reject) => {
    db.query(
      `SELECT * FROM attendance WHERE user_id = ? AND date = ?`,
      [userId, today],
      (err, data) => {
        if (err) reject(err);
        else resolve(data[0]);
      }
    );
  });

  if (existing) throw new Error('Already checked in');

  const now = new Date();
  const shiftStart = new Date(`${today}T${shift.start_time}`);

  let status = 'present';
  if (now > shiftStart) status = 'late';

  const insertSql = `
    INSERT INTO attendance 
    (user_id, shift_id, date, check_in, status)
    VALUES (?, ?, ?, NOW(), ?)
  `;

  await new Promise((resolve, reject) => {
    db.query(
      insertSql,
      [userId, shift.shift_id, today, status],
      (err) => {
        if (err) reject(err);
        else resolve();
      }
    );
  });

  return status;
};

// CHECK-OUT
exports.checkOut = async (userId) => {
  const today = getToday();

  const attendance = await new Promise((resolve, reject) => {
    db.query(
      `SELECT * FROM attendance WHERE user_id = ? AND date = ?`,
      [userId, today],
      (err, data) => {
        if (err) reject(err);
        else resolve(data[0]);
      }
    );
  });

  if (!attendance) throw new Error('Check-in first');
  if (attendance.check_out) throw new Error('Already checked out');

  const now = new Date();
  const workedMinutes = calculateMinutes(attendance.check_in, now);

  let status = attendance.status;
  let overtime = 0;

  if (workedMinutes < HALF_DAY_MINUTES) {
    status = 'half-day';
  } else if (workedMinutes >= FULL_DAY_MINUTES) {
    status = 'present';
    overtime = workedMinutes - FULL_DAY_MINUTES;
  }

  const updateSql = `
    UPDATE attendance
    SET check_out = NOW(), status = ?, overtime_minutes = ?
    WHERE id = ?
  `;

  await new Promise((resolve, reject) => {
    db.query(updateSql, [status, overtime, attendance.id], (err) => {
      if (err) reject(err);
      else resolve();
    });
  });

  return { workedMinutes, status, overtime };
};