const { getDb } = require('../db/connection');
const { calculateOrderPriority } = require('../services/priorityEngine');

function formatOrderCode(id) {
  return `PO-${String(1000 + Number(id)).padStart(4, '0')}`;
}

function mapRowToOrder(row, referenceDate = new Date()) {
  if (!row) return null;

  const livePriority = calculateOrderPriority({
    quantity: row.quantity,
    dueDate: row.due_date,
    status: row.status,
    referenceDate,
  });

  return {
    id: row.id,
    orderCode: row.order_code || formatOrderCode(row.id),
    productName: row.product_name,
    quantity: row.quantity,
    status: row.status,
    dueDate: row.due_date,
    priorityScore: livePriority.priorityScore,
    priorityLevel: livePriority.priorityLevel,
    priorityReason: livePriority.priorityReason,
    daysUntilDue: livePriority.daysUntilDue,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const ALLOWED_SORT_COLUMNS = {
  priority: 'priority_score',
  dueDate: 'due_date',
  quantity: 'quantity',
  createdAt: 'id',
  id: 'id',
};

function findAllOrders({
  status,
  search,
  sortBy = 'priority',
  order = 'desc',
  page = 1,
  limit = 50,
  referenceDate = new Date(),
} = {}) {
  const db = getDb();
  const conditions = [];
  const params = [];

  if (status && ['Pending', 'In Progress', 'Completed'].includes(status)) {
    conditions.push('status = ?');
    params.push(status);
  }

  if (search && search.trim() !== '') {
    const term = `%${search.trim()}%`;
    conditions.push('(product_name LIKE ? OR order_code LIKE ?)');
    params.push(term, term);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const sortCol = ALLOWED_SORT_COLUMNS[sortBy] || 'priority_score';
  const sortDir = String(order).toLowerCase() === 'asc' ? 'ASC' : 'DESC';

  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(200, Math.max(1, Number(limit) || 50));
  const offset = (safePage - 1) * safeLimit;

  const totalRow = db
    .prepare(`SELECT COUNT(*) AS total FROM production_orders ${whereClause}`)
    .get(...params);

  const summaryRow = db
    .prepare(
      `SELECT
        COUNT(*) AS totalAll,
        SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) AS pendingCount,
        SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) AS inProgressCount,
        SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) AS completedCount,
        SUM(CASE WHEN status != 'Completed' THEN quantity ELSE 0 END) AS activeUnits
      FROM production_orders`
    )
    .get();

  const rows = db
    .prepare(
      `SELECT *
       FROM production_orders
       ${whereClause}
       ORDER BY ${sortCol} ${sortDir}, due_date ASC, id DESC
       LIMIT ? OFFSET ?`
    )
    .all(...params, safeLimit, offset);

  const orders = rows.map((row) => mapRowToOrder(row, referenceDate));

  // If sorted by priority, ensure exact live-calculated order consistency
  if (sortBy === 'priority') {
    orders.sort((a, b) =>
      sortDir === 'DESC'
        ? b.priorityScore - a.priorityScore || a.dueDate.localeCompare(b.dueDate)
        : a.priorityScore - b.priorityScore || a.dueDate.localeCompare(b.dueDate)
    );
  }

  const total = Number(totalRow?.total || 0);

  return {
    data: orders,
    meta: {
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
      summary: {
        totalOrders: Number(summaryRow?.totalAll || 0),
        pending: Number(summaryRow?.pendingCount || 0),
        inProgress: Number(summaryRow?.inProgressCount || 0),
        completed: Number(summaryRow?.completedCount || 0),
        activeUnits: Number(summaryRow?.activeUnits || 0),
      },
    },
  };
}

function findOrderById(id, referenceDate = new Date()) {
  const db = getDb();
  const row = db
    .prepare('SELECT * FROM production_orders WHERE id = ?')
    .get(id);
  return mapRowToOrder(row, referenceDate);
}

function createOrder({
  productName,
  quantity,
  dueDate,
  status = 'Pending',
  priorityScore,
  priorityLevel,
  createdBy = 'system',
}) {
  const db = getDb();

  const insertResult = db
    .prepare(
      `INSERT INTO production_orders
        (product_name, quantity, status, due_date, priority_score, priority_level, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      productName,
      quantity,
      status,
      dueDate,
      priorityScore,
      priorityLevel,
      createdBy
    );

  const id = insertResult.lastInsertRowid;
  const orderCode = formatOrderCode(id);

  db.prepare('UPDATE production_orders SET order_code = ? WHERE id = ?').run(
    orderCode,
    id
  );

  return findOrderById(id);
}

function updateOrderStatus({ id, status, priorityScore, priorityLevel }) {
  const db = getDb();
  const result = db
    .prepare(
      `UPDATE production_orders
       SET status = ?,
           priority_score = ?,
           priority_level = ?,
           updated_at = datetime('now')
       WHERE id = ?`
    )
    .run(status, priorityScore, priorityLevel, id);

  if (result.changes === 0) {
    return null;
  }

  return findOrderById(id);
}

module.exports = {
  formatOrderCode,
  findAllOrders,
  findOrderById,
  createOrder,
  updateOrderStatus,
};
