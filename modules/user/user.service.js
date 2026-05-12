const db = require('../../config/db');
const generateId = require('../../utils/generateCustomId');

// Role mapping
const roleMap = {
  admin: 1,
  doctor: 2,
  nurse: 3,
  staff: 4
};

//  Department mapping
const deptMap = {
  icu: 1,
  er: 2,
  opd: 3
};

// ASSIGN ROLE + DEPARTMENT + CUSTOM ID
exports.assignUser = async ({ userId, role, department }) => {
  const roleKey = role.toLowerCase();
  const deptKey = department.toLowerCase();

  const roleId = roleMap[roleKey];
  const departmentId = deptMap[deptKey];

  if (!roleId) throw new Error('Invalid role');
  if (!departmentId) throw new Error('Invalid department');

  //  Prefix generate (DOC-ICU-)
  const baseId = generateId(roleKey, deptKey, 0);
  const prefix = baseId.slice(0, -4); // remove 0000

  //  Find last ID
  const lastSql = `
    SELECT custom_id
    FROM users
    WHERE custom_id LIKE ?
    ORDER BY custom_id DESC
    LIMIT 1
  `;

  const lastRecord = await new Promise((resolve, reject) => {
    db.query(lastSql, [`${prefix}%`], (err, data) => {
      if (err) reject(err);
      else resolve(data[0]);
    });
  });

  let lastNumber = 0;

  if (lastRecord && lastRecord.custom_id) {
    const parts = lastRecord.custom_id.split('-');
    lastNumber = parseInt(parts[2], 10);
  }

  let customId;
  let isUnique = false;

  //  IMPORTANT: ensure unique ID (loop)
  while (!isUnique) {
    lastNumber += 1;
    customId = generateId(roleKey, deptKey, lastNumber);

    const checkSql = `SELECT id FROM users WHERE custom_id = ?`;

    const exists = await new Promise((resolve, reject) => {
      db.query(checkSql, [customId], (err, data) => {
        if (err) reject(err);
        else resolve(data.length > 0);
      });
    });

    if (!exists) {
      isUnique = true;
    }
  }

  //  Update user
  const updateSql = `
    UPDATE users
    SET role_id = ?, department_id = ?, custom_id = ?
    WHERE id = ?
  `;

  const result = await new Promise((resolve, reject) => {
    db.query(
      updateSql,
      [roleId, departmentId, customId, userId],
      (err, data) => {
        if (err) reject(err);
        else resolve(data);
      }
    );
  });

  if (result.affectedRows === 0) {
    throw new Error('User not found');
  }

  return customId;
};



//  GET ALL USERS (Admin Panel)
exports.getAllUsers = () => {
 const sql = `
  SELECT 
    u.id,
    u.name,
    u.email,
    u.phone,
    u.custom_id,
    r.name AS role,
    d.name AS department,
    u.status
  FROM users u
  LEFT JOIN roles r ON u.role_id = r.id
  LEFT JOIN departments d ON u.department_id = d.id
  WHERE r.name != 'admin'
  ORDER BY u.id DESC
`;

  return new Promise((resolve, reject) => {
    db.query(sql, (err, data) => {
      if (err) reject(err);
      else resolve(data);
    });
  });
};