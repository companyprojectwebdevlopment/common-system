const db = require('../../config/db');

const getToday = () => new Date().toISOString().split('T')[0];

exports.getAdminDashboard = async () => {
  const today = getToday();

  // total users
  const totalUsers = await new Promise((res, rej) => {
    db.query(`SELECT COUNT(*) as total FROM users`, (err, data) => {
      if (err) rej(err);
      else res(data[0].total);
    });
  });

  // present
  const present = await new Promise((res, rej) => {
    db.query(
      `SELECT COUNT(*) as total FROM attendance WHERE date=? AND status='present'`,
      [today],
      (err, data) => {
        if (err) rej(err);
        else res(data[0].total);
      }
    );
  });

  // late
  const late = await new Promise((res, rej) => {
    db.query(
      `SELECT COUNT(*) as total FROM attendance WHERE date=? AND status='late'`,
      [today],
      (err, data) => {
        if (err) rej(err);
        else res(data[0].total);
      }
    );
  });

  const absent = totalUsers - (present + late);

  return {
    totalUsers,
    present,
    late,
    absent
  };
};







// USER DASHBOARD
exports.getUserDashboard = async (userId) => {
  const today = new Date().toISOString().split('T')[0];

  // today attendance
  const todayData = await new Promise((res, rej) => {
    db.query(
      `SELECT check_in, check_out, status FROM attendance WHERE user_id=? AND date=?`,
      [userId, today],
      (err, data) => {
        if (err) rej(err);
        else res(data[0]);
      }
    );
  });

  // monthly working minutes
  const month = today.slice(0, 7);

  const monthly = await new Promise((res, rej) => {
    db.query(
      `SELECT SUM(TIMESTAMPDIFF(MINUTE, check_in, check_out)) as total FROM attendance 
       WHERE user_id=? AND DATE_FORMAT(date, '%Y-%m')=? AND check_out IS NOT NULL`,
      [userId, month],
      (err, data) => {
        if (err) rej(err);
        else res(data[0].total || 0);
      }
    );
  });

  return {
    today: todayData || { status: 'absent' },
    monthlyMinutes: monthly
  };
};