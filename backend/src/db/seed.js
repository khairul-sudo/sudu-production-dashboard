const { getDb } = require('./connection');
const { hashPassword } = require('../middleware/auth');
const { calculateOrderPriority } = require('../services/priorityEngine');
const { formatOrderCode } = require('../repositories/orderRepository');

const DEFAULT_DEMO_USER = {
  email: 'manager@sudu.ai',
  password: 'SuduErp2026!',
  fullName: 'Amina Rahman (Plant Manager)',
  role: 'production_manager',
};

function offsetIsoDate(daysOffset, baseDate = new Date()) {
  const d = new Date(baseDate);
  d.setUTCDate(d.getUTCDate() + daysOffset);
  return d.toISOString().slice(0, 10);
}

function ensureDefaultData(db = getDb()) {
  const existingUser = db
    .prepare('SELECT id FROM users WHERE email = ?')
    .get(DEFAULT_DEMO_USER.email);

  if (!existingUser) {
    db.prepare(
      `INSERT INTO users (email, password_hash, full_name, role)
       VALUES (?, ?, ?, ?)`
    ).run(
      DEFAULT_DEMO_USER.email,
      hashPassword(DEFAULT_DEMO_USER.password),
      DEFAULT_DEMO_USER.fullName,
      DEFAULT_DEMO_USER.role
    );
  }

  const orderCount = db
    .prepare('SELECT COUNT(*) AS count FROM production_orders')
    .get();

  if (Number(orderCount?.count || 0) === 0) {
    const sampleOrders = [
      {
        productName: 'CNC Servo Actuator Housing (Rev B)',
        quantity: 1200,
        status: 'In Progress',
        dueDate: offsetIsoDate(1),
      },
      {
        productName: 'Industrial PLC Edge Gateway v3',
        quantity: 450,
        status: 'Pending',
        dueDate: offsetIsoDate(2),
      },
      {
        productName: 'Robotic Gripper Jaw Assembly',
        quantity: 180,
        status: 'Pending',
        dueDate: offsetIsoDate(0),
      },
      {
        productName: 'Optical Vision Sensor Bracket',
        quantity: 2500,
        status: 'Pending',
        dueDate: offsetIsoDate(6),
      },
      {
        productName: 'AGV LiFePO4 Battery Enclosure',
        quantity: 95,
        status: 'In Progress',
        dueDate: offsetIsoDate(10),
      },
      {
        productName: 'Stainless Conveying Roller Set',
        quantity: 600,
        status: 'Completed',
        dueDate: offsetIsoDate(-1),
      },
    ];

    const insertStmt = db.prepare(
      `INSERT INTO production_orders
        (product_name, quantity, status, due_date, priority_score, priority_level, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    const codeStmt = db.prepare(
      'UPDATE production_orders SET order_code = ? WHERE id = ?'
    );

    for (const item of sampleOrders) {
      const { priorityScore, priorityLevel } = calculateOrderPriority({
        quantity: item.quantity,
        dueDate: item.dueDate,
        status: item.status,
      });

      const res = insertStmt.run(
        item.productName,
        item.quantity,
        item.status,
        item.dueDate,
        priorityScore,
        priorityLevel,
        DEFAULT_DEMO_USER.email
      );
      codeStmt.run(formatOrderCode(res.lastInsertRowid), res.lastInsertRowid);
    }
  }
}

if (require.main === module) {
  ensureDefaultData();
  console.log('Database seeded successfully with demo manager and production orders.');
}

module.exports = {
  DEFAULT_DEMO_USER,
  offsetIsoDate,
  ensureDefaultData,
};
