const fs = require('fs');
const path = require('path');
const env = require('../config/env');

const SCHEMA_PATH = path.resolve(__dirname, './schema.sql');

/**
 * Loads better-sqlite3 when available (Node 18/20/22 LTS) and falls back cleanly
 * to Node's built-in node:sqlite (Node 22.5+ / Node 24+) when native prebuilds are absent.
 */
function openSqliteDriver(targetPath) {
  try {
    // eslint-disable-next-line global-require
    const BetterSqlite3 = require('better-sqlite3');
    return new BetterSqlite3(targetPath);
  } catch (_nativeLoadErr) {
    // eslint-disable-next-line global-require
    const { DatabaseSync } = require('node:sqlite');
    return new DatabaseSync(targetPath);
  }
}

let activeDb = null;

function createDatabase(customDbPath) {
  const targetPath = customDbPath || env.dbPath;

  if (targetPath !== ':memory:') {
    const dir = path.dirname(targetPath);
    fs.mkdirSync(dir, { recursive: true });
  }

  const rawDb = openSqliteDriver(targetPath);

  if (targetPath !== ':memory:') {
    rawDb.exec('PRAGMA journal_mode = WAL;');
  }
  rawDb.exec('PRAGMA foreign_keys = ON;');

  const schemaSql = fs.readFileSync(SCHEMA_PATH, 'utf8');
  rawDb.exec(schemaSql);

  return {
    raw: rawDb,
    exec(sql) {
      return rawDb.exec(sql);
    },
    prepare(sql) {
      const stmt = rawDb.prepare(sql);
      return {
        run(...params) {
          const res = stmt.run(...params);
          return {
            changes: Number(res.changes),
            lastInsertRowid: Number(res.lastInsertRowid),
          };
        },
        get(...params) {
          const row = stmt.get(...params);
          return row ? { ...row } : null;
        },
        all(...params) {
          const rows = stmt.all(...params);
          return rows.map((row) => ({ ...row }));
        },
      };
    },
    close() {
      if (typeof rawDb.close === 'function') {
        rawDb.close();
      }
    },
  };
}

function getDb() {
  if (!activeDb) {
    activeDb = createDatabase(env.dbPath);
  }
  return activeDb;
}

function setDb(dbInstance) {
  activeDb = dbInstance;
}

function closeDb() {
  if (activeDb) {
    activeDb.close();
    activeDb = null;
  }
}

module.exports = {
  createDatabase,
  getDb,
  setDb,
  closeDb,
};
