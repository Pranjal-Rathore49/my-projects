// backend/server.js
const express = require('express');
const mysql = require('mysql2/promise');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const port = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Database Connection Pool
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '0987654321',
  database: 'senior-junior-portal',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Export the pool
module.exports = pool;

// Routes
const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profile');
const messagesRoutes = require('./routes/messages');  // NEW

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/messages', messagesRoutes);             // NEW

// Test route
app.get('/', (req, res) => {
  res.send('Senior-Junior Portal Backend is live!');
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
