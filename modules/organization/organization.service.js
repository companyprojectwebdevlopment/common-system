const db = require("../../config/db");

// unique code generator
const generateCode = () => {
  return "ORG-" + Math.floor(1000 + Math.random() * 9000);
};

// CREATE ORGANIZATION
exports.createOrganization = async ({ name, platform, sub_platform, admin_id }) => {
  try {
    const code = generateCode();

    console.log("ORG SERVICE DATA:", {
      name,
      platform,
      sub_platform,
      code,
      admin_id,
    });

    const sql = `
      INSERT INTO organizations 
      (name, platform, sub_platform, unique_code, admin_id)
      VALUES (?, ?, ?, ?, ?)
    `;

    const result = await new Promise((resolve, reject) => {
      db.query(
        sql,
        [name, platform, sub_platform, code, admin_id],
        (err, data) => {
          if (err) {
            console.log("ORG INSERT ERROR:", err);
            reject(err);
          } else {
            resolve(data);
          }
        }
      );
    });

    console.log("ORG INSERTED ID:", result.insertId);

    await new Promise((resolve, reject) => {
      db.query(
        "UPDATE users SET organization_id = ? WHERE id = ?",
        [result.insertId, admin_id],
        (err) => {
          if (err) {
            console.log("USER ORG UPDATE ERROR:", err);
            reject(err);
          } else {
            resolve();
          }
        }
      );
    });

    console.log("ADMIN USER UPDATED WITH ORG:", result.insertId);

    return code;

  } catch (err) {
    console.log("CREATE ORGANIZATION FAILED:", err);
    throw err;
  }
};

// JOIN ORGANIZATION BY CODE
exports.joinOrganization = async ({ userId, code }) => {
  try {
    console.log("JOIN ORG DATA:", { userId, code });

    const org = await new Promise((resolve, reject) => {
      db.query(
        "SELECT * FROM organizations WHERE unique_code = ?",
        [code],
        (err, data) => {
          if (err) reject(err);
          else resolve(data[0]);
        }
      );
    });

    if (!org) throw new Error("Invalid code");

    await new Promise((resolve, reject) => {
      db.query(
        "UPDATE users SET organization_id = ? WHERE id = ?",
        [org.id, userId],
        (err) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });

    console.log("USER JOINED ORG:", org.id);

    return org;

  } catch (err) {
    console.log("JOIN ORGANIZATION FAILED:", err);
    throw err;
  }
};