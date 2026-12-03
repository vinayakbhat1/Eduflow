const http = require('http');
const mongoose = require('mongoose');
const { env, assertEnv } = require('./config/env');
const connectDB = require('./config/db');
const app = require('./app');
const { initSocket } = require('./sockets');

async function start() {
  assertEnv();
  await connectDB();

  const server = http.createServer(app);
  app.set('io', initSocket(server));

  server.listen(env.port, () => console.log(`API running on http://localhost:${env.port}`));

  // Graceful shutdown: stop taking requests, then close the DB.
  const shutdown = () => server.close(async () => { await mongoose.disconnect(); process.exit(0); });
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('Failed to start:', err.message);
  process.exit(1);
});
