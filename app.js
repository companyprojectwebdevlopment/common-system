const express = require('express');
const cors = require('cors');
const path = require('path');
const expressLayouts = require('express-ejs-layouts');

const app = express();

app.use(cors());

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// EJS setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(expressLayouts);
app.set('layout', 'layouts/main');

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// ROUTES
const authRoutes = require('./api/v1/auth.api');
const userRoutes = require('./api/v1/user.api');
const attendanceRoutes = require('./api/v1/attendance.api');
const shiftRoutes = require('./api/v1/shift.api');
const reportRoutes = require('./api/v1/report.api');
const dashboardRoutes = require('./api/v1/dashboard.api');
const analyticsRoutes = require('./api/v1/analytics.api');
const orgRoutes = require('./api/v1/organization.api');

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/user', userRoutes);
app.use('/api/v1/attendance', attendanceRoutes);
app.use('/api/v1/shift', shiftRoutes);
app.use('/api/v1/report', reportRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/organization', orgRoutes);

// MIDDLEWARE
const authMiddleware = require('./middleware/authMiddleware');
const roleMiddleware = require('./middleware/roleMiddleware');

// FRONTEND AUTH PAGES
app.get('/', (req, res) => {
  res.redirect('/login');
});

app.get('/register', (req, res) => {
  res.render('auth/register', { title: 'Register' });
});

app.get('/verify-otp', (req, res) => {
  res.render('auth/verify-otp', { title: 'Verify OTP' });
});

app.get('/setup-account', (req, res) => {
  res.render('auth/setup-account', { title: 'Setup Account' });
});

app.get('/login', (req, res) => {
  res.render('auth/login', { title: 'Login' });
});

// DASHBOARD FRONTEND PAGES
app.get('/admin/dashboard', (req, res) => {
  res.render('admin/dashboard', { title: 'Admin Dashboard' });
});

app.get('/user/dashboard', (req, res) => {
  res.render('user/dashboard', { title: 'User Dashboard' });
});

// PROTECTED TEST ROUTE
app.get('/protected', authMiddleware, (req, res) => {
  res.json({
    message: 'Access granted',
    user: req.user
  });
});

// ROLE BASED TEST ROUTES
app.get('/admin-only', authMiddleware, roleMiddleware(1), (req, res) => {
  res.json({
    success: true,
    message: 'Admin access granted'
  });
});

app.get('/staff-area', authMiddleware, roleMiddleware(2, 3, 4), (req, res) => {
  res.json({
    success: true,
    message: 'Doctor/Nurse/Staff access granted'
  });
});

module.exports = app;