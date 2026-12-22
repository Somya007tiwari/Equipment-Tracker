const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const http = require('http');
const app = require('./app');
const { testDbConnection } = require('./config/db');
const { initDb } = require('./config/initDb');
const { initSocket } = require('./socket/socket');

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await testDbConnection();
    console.log('PostgreSQL connected successfully.');

    await initDb();
    console.log('Database tables verified.');

    const server = http.createServer(app);
    initSocket(server);
    console.log('Socket.IO initialized.');

    server.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
