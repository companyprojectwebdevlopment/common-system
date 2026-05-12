const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'kc928987@gmail.com',
    pass: 'ccvefbeaajlgdyps'
  }
});

module.exports = transporter;