const db = require('../../config/db');
const bcrypt = require('bcrypt');
const transporter = require('../../config/mail');
const jwt = require('jsonwebtoken');
const env = require('../../config/env');
const orgService = require('../organization/organization.service');

const createToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      role: user.role,
      platform: user.platform,
      organization_id: user.organization_id
    },
    env.JWT_SECRET,
    { expiresIn: '1d' }
  );
};

const getUserById = async (id) => {
  return new Promise((res, rej) => {
    db.query('SELECT * FROM users WHERE id = ?', [id], (err, result) => {
      if (err) rej(err);
      else res(result[0]);
    });
  });
};

const updateOrganizationProfile = async ({
  orgId,
  email,
  phone,
  address,
  logo
}) => {

  const sql = `
    UPDATE organizations
    SET email = ?, phone = ?, address = ?, logo = ?
    WHERE id = ?
  `;

  await new Promise((res, rej) => {
    db.query(
      sql,
      [
        email || null,
        phone || null,
        address || null,
        logo || null,
        orgId
      ],
      (err) => {
        if (err) rej(err);
        else res();
      }
    );
  });
};

// ========================
// SEND OTP
// ========================
exports.sendOtp = async ({ name, email, password }) => {

  const checkUser = `SELECT * FROM users WHERE email = ?`;

  const existing = await new Promise((res, rej) => {
    db.query(checkUser, [email], (err, result) => {
      if (err) rej(err);
      else res(result);
    });
  });

  if (existing.length > 0) {
    throw new Error('Email already registered');
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  const expires = new Date(Date.now() + 5 * 60 * 1000);

  const sql = `
    INSERT INTO otp_verifications (name, email, password, otp, expires_at)
    VALUES (?, ?, ?, ?, ?)
  `;

  await new Promise((res, rej) => {
    db.query(
      sql,
      [name, email, password, otp, expires],
      (err) => {
        if (err) rej(err);
        else res();
      }
    );
  });

  await transporter.sendMail({
    from: 'YOUR_EMAIL@gmail.com',
    to: email,
    subject: 'OTP Verification',
    text: `Your OTP is ${otp}`
  });

  console.log("OTP SENT:", otp);

  return true;
};

// ========================
// VERIFY OTP
// ========================
exports.verifyOtp = async ({
  email,
  otp,
  role,
  platform,
  sub_platform,
  organizationName,
  joinCode,

  phone,
  image,
  designation,
  address,

  orgEmail,
  orgPhone,
  orgAddress,
  logo
}) => {

  console.log("VERIFY START");

  console.log({
    email,
    otp,
    role,
    platform,
    sub_platform,
    organizationName
  });

  const sql = `
    SELECT * FROM otp_verifications 
    WHERE email = ? AND otp = ?
    ORDER BY id DESC LIMIT 1
  `;

  const record = await new Promise((res, rej) => {
    db.query(sql, [email, otp], (err, result) => {
      if (err) rej(err);
      else res(result[0]);
    });
  });

  console.log("OTP RECORD:", record);

  if (!record) {
    throw new Error('Invalid OTP');
  }

  if (new Date() > new Date(record.expires_at)) {
    throw new Error('OTP expired');
  }

  const hashedPassword = await bcrypt.hash(record.password, 10);

  console.log("PASSWORD HASHED");

  const insertSql = `
    INSERT INTO users 
    (
      name,
      email,
      password,
      role,
      platform,
      sub_platform,
      phone,
      image,
      designation,
      address
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  console.log("INSERT USER START");

  console.log({
    role,
    platform,
    sub_platform,
    phone,
    image,
    designation,
    address
  });

  const result = await new Promise((res, rej) => {

    db.query(
      insertSql,
      [
        record.name,
        record.email,
        hashedPassword,
        role,
        platform,
        sub_platform,
        phone || null,
        image || null,
        designation || null,
        address || null
      ],
      (err, data) => {

        if (err) {
          console.log("USER INSERT ERROR:", err);
          rej(err);
        }

        else {
          res(data);
        }
      }
    );

  });

  const userId = result.insertId;

  console.log("USER INSERTED:", userId);

  // ========================
  // ADMIN
  // ========================
  if (role === 'admin') {

    if (!organizationName) {
      throw new Error('Organization name required');
    }

    console.log("CREATE ORG START");

    const code = await orgService.createOrganization({
      name: organizationName,
      platform,
      sub_platform,
      admin_id: userId
    });

    console.log("ORG CREATED:", code);

    const userAfterOrg = await getUserById(userId);

    console.log("USER AFTER ORG:", userAfterOrg);

    if (userAfterOrg.organization_id) {

      await updateOrganizationProfile({
        orgId: userAfterOrg.organization_id,
        email: orgEmail,
        phone: orgPhone,
        address: orgAddress,
        logo
      });

      console.log("ORG PROFILE UPDATED");
    }

    const user = await getUserById(userId);

    const token = createToken(user);

    console.log("ADMIN COMPLETE");

    return {
      message: 'Admin registered & organization created',
      orgCode: code,
      token,
      user
    };
  }

  // ========================
  // USER
  // ========================
  if (role === 'user') {

    if (!joinCode) {
      throw new Error('Join code required');
    }

    await orgService.joinOrganization({
      userId,
      code: joinCode
    });

    console.log("USER JOINED ORG");

    const user = await getUserById(userId);

    const token = createToken(user);

    return {
      message: 'User registered & joined organization',
      token,
      user
    };
  }

  const user = await getUserById(userId);

  const token = createToken(user);

  return {
    message: 'Registered',
    token,
    user
  };
};

// ========================
// LOGIN
// ========================
exports.loginUser = async ({ email, password }) => {

  const sql = `SELECT * FROM users WHERE email = ?`;

  const user = await new Promise((res, rej) => {
    db.query(sql, [email], (err, result) => {

      if (err) rej(err);
      else res(result[0]);

    });
  });

  if (!user) {
    throw new Error('Account not found. Please create an account.');
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    throw new Error('Invalid password');
  }

  const token = createToken(user);

  return {
    token,
    user
  };
};