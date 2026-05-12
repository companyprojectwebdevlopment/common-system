const app = require('./app');
const db = require('./config/db');
const env = require('./config/env');

const PORT = env.PORT || 5000;

// DB Connection Test
db.getConnection((err, connection) => {
  if (err) {
    console.error('DB Connection Failed:', err.message);
  } else {
    console.log('Database Connected');
    connection.release();
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});