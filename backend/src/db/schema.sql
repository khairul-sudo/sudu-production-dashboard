-- SuDu AI ERP - Production Order Management Schema
-- Optimized with composite indexes for high-volume dashboard queries

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'production_manager',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS production_orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_code TEXT UNIQUE,
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'In Progress', 'Completed')),
  due_date TEXT NOT NULL,
  priority_score INTEGER NOT NULL DEFAULT 50 CHECK (priority_score >= 0 AND priority_score <= 100),
  priority_level TEXT NOT NULL DEFAULT 'Normal',
  created_by TEXT DEFAULT 'system',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Indexes supporting high-cardinality filtering and sorting across thousands of orders
CREATE INDEX IF NOT EXISTS idx_orders_status_priority
  ON production_orders (status, priority_score DESC, due_date ASC);

CREATE INDEX IF NOT EXISTS idx_orders_due_date
  ON production_orders (due_date ASC);

CREATE INDEX IF NOT EXISTS idx_orders_created_at
  ON production_orders (created_at DESC);
