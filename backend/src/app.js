const express = require('express');
const cors = require('cors');
const { testDbConnection } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const equipmentRoutes = require('./routes/equipmentRoutes');

const app = express();

const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map((origin) => origin.trim()).filter(Boolean)
  : '*';

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.get('/api/health', async (req, res) => {
  try {
    const dbInfo = await testDbConnection();
    res.json({
      status: 'ok',
      database: 'connected',
      timestamp: dbInfo.current_time,
    });
  } catch (error) {
    console.error('Health check failed:', error.message);
    res.status(500).json({
      status: 'error',
      database: 'disconnected',
      message: 'Could not connect to PostgreSQL',
    });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/equipment', equipmentRoutes);

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ message: 'Invalid JSON request body' });
  }
  console.error('Unhandled error:', err.message);
  return res.status(500).json({ message: 'Internal server error' });
});

module.exports = app;
