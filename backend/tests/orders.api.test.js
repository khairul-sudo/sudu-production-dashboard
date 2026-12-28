const request = require('supertest');
const { createApp } = require('../src/app');
const { createDatabase, setDb, closeDb } = require('../src/db/connection');
const { ensureDefaultData, DEFAULT_DEMO_USER } = require('../src/db/seed');

describe('Production Orders REST API (/api/orders & /api/auth)', () => {
  let app;
  let authToken;

  beforeEach(async () => {
    // Isolated in-memory SQLite database per test
    const memoryDb = createDatabase(':memory:');
    setDb(memoryDb);
    ensureDefaultData(memoryDb);
    app = createApp();

    const loginRes = await request(app).post('/api/auth/login').send({
      email: DEFAULT_DEMO_USER.email,
      password: DEFAULT_DEMO_USER.password,
    });

    authToken = loginRes.body.token;
  });

  afterEach(() => {
    closeDb();
  });

  describe('Authentication & Authorization', () => {
    test('rejects unauthenticated access to GET /api/orders with 401', async () => {
      const res = await request(app).get('/api/orders');

      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('UNAUTHORIZED');
    });

    test('rejects invalid login credentials with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: DEFAULT_DEMO_USER.email,
        password: 'wrong-password',
      });

      expect(res.status).toBe(401);
      expect(res.body.error.message).toMatch(/invalid email or password/i);
    });
  });

  describe('POST /api/orders (Order Creation & Input Validation)', () => {
    test('creates a valid production order and computes AI priority score (201)', async () => {
      const payload = {
        productName: 'Precision Harmonic Drive Gearset',
        quantity: 350,
        dueDate: '2027-01-05',
      };

      const res = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .send(payload);

      expect(res.status).toBe(201);
      expect(res.body.data).toMatchObject({
        productName: 'Precision Harmonic Drive Gearset',
        quantity: 350,
        status: 'Pending',
        dueDate: '2027-01-05',
      });
      expect(res.body.data.orderCode).toMatch(/^PO-\d+$/);
      expect(typeof res.body.data.priorityScore).toBe('number');
      expect(res.body.data.priorityScore).toBeGreaterThan(0);
    });

    test('rejects non-positive or non-integer quantity with 400 validation error', async () => {
      const negativeQtyRes = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          productName: 'Laser Diode Module',
          quantity: -15,
          dueDate: '2027-01-10',
        });

      expect(negativeQtyRes.status).toBe(400);
      expect(negativeQtyRes.body.error.code).toBe('VALIDATION_ERROR');
      expect(negativeQtyRes.body.error.details.validationErrors[0].field).toBe(
        'quantity'
      );

      const decimalQtyRes = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          productName: 'Laser Diode Module',
          quantity: 12.5,
          dueDate: '2027-01-10',
        });

      expect(decimalQtyRes.status).toBe(400);
    });

    test('rejects impossible calendar dates (e.g. 2026-02-30) and empty product names with 400', async () => {
      const badDateRes = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          productName: 'Hydraulic Manifold Block',
          quantity: 40,
          dueDate: '2026-02-30',
        });

      expect(badDateRes.status).toBe(400);
      expect(badDateRes.body.error.details.validationErrors[0].field).toBe(
        'dueDate'
      );

      const emptyNameRes = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          productName: ' ',
          quantity: 40,
          dueDate: '2027-02-15',
        });

      expect(emptyNameRes.status).toBe(400);
      expect(emptyNameRes.body.error.details.validationErrors[0].field).toBe(
        'productName'
      );
    });
  });

  describe('GET /api/orders & PATCH /api/orders/:id (Retrieval & Status Transitions)', () => {
    test('retrieves seeded orders with KPI summary metadata and supports status filtering', async () => {
      const allRes = await request(app)
        .get('/api/orders')
        .set('Authorization', `Bearer ${authToken}`);

      expect(allRes.status).toBe(200);
      expect(Array.isArray(allRes.body.data)).toBe(true);
      expect(allRes.body.data.length).toBe(6);
      expect(allRes.body.meta.summary.totalOrders).toBe(6);

      const pendingRes = await request(app)
        .get('/api/orders?status=Pending')
        .set('Authorization', `Bearer ${authToken}`);

      expect(pendingRes.status).toBe(200);
      expect(
        pendingRes.body.data.every((order) => order.status === 'Pending')
      ).toBe(true);
    });

    test('updates an order status via PATCH /api/orders/:id and recalculates priority', async () => {
      const createRes = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          productName: 'Automated Conveyor Drive Unit',
          quantity: 200,
          dueDate: '2027-01-03',
        });

      const orderId = createRes.body.data.id;

      const inProgressRes = await request(app)
        .patch(`/api/orders/${orderId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'In Progress' });

      expect(inProgressRes.status).toBe(200);
      expect(inProgressRes.body.data.status).toBe('In Progress');

      const completedRes = await request(app)
        .patch(`/api/orders/${orderId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'Completed' });

      expect(completedRes.status).toBe(200);
      expect(completedRes.body.data.status).toBe('Completed');
      expect(completedRes.body.data.priorityScore).toBe(0);
    });

    test('returns 404 for non-existent order ID and 400 for invalid status value', async () => {
      const missingRes = await request(app)
        .patch('/api/orders/99999')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'In Progress' });

      expect(missingRes.status).toBe(404);

      const invalidStatusRes = await request(app)
        .patch('/api/orders/1')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'Archived' });

      expect(invalidStatusRes.status).toBe(400);
    });
  });
});
