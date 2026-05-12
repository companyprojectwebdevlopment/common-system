const userService = require('./user.service');
const db = require('../../config/db');
const bcrypt = require('bcrypt');


// 🔥 CREATE USER (Form থেকে)
exports.createUser = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'All fields required'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const sql = `
      INSERT INTO users (name, email, phone, password)
      VALUES (?, ?, ?, ?)
    `;

    db.query(sql, [name, email, phone, hashedPassword], (err) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: err.message
        });
      }

      res.json({
        success: true,
        message: 'User created successfully'
      });
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};


// 🔥 ASSIGN USER (role + department + custom_id)
exports.assignUser = async (req, res) => {
  try {
    const { userId, role, department } = req.body;

    if (!userId || !role || !department) {
      return res.status(400).json({
        success: false,
        message: 'userId, role, department required'
      });
    }

    const customId = await userService.assignUser({
      userId,
      role,
      department
    });

    res.json({
      success: true,
      message: 'User assigned successfully',
      customId
    });

  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};


// 🔥 GET ALL USERS (Admin Panel)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await userService.getAllUsers();

    res.json({
      success: true,
      data: users
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};


// 🔥 GET SINGLE USER
exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await userService.getUserById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};