const { createApp } = require('./app');
const env = require('./config/env');
const { getDb, closeDb } = require('./db/connection');
const { ensureDefaultData } = require('./db/seed');

// Initialize SQLite database and seed initial ERP demo records if empty
getDb();
ensureDefaultData();

const app = createApp();

const server = app.listen(env.port, () => {
  console.log(
    `[SuDu AI ERP] Production Order API listening on http://localhost:${env.port}`
  );
});

function shutdown(signal) {
  console.log(`\n[${signal}] Shutting down gracefully...`);
  server.close(() => {
    closeDb();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
