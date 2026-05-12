require('dotenv').config();

module.exports = {
  PORT: process.env.PORT || 5000,
  DB_HOST: process.env.DB_HOST || 'localhost',
  DB_USER: process.env.DB_USER || 'root',
  DB_PASS: process.env.DB_PASS || 'krishna@123',
  DB_NAME: process.env.DB_NAME || 'attendance_system',
  JWT_SECRET: process.env.JWT_SECRET || 'secret123'
};