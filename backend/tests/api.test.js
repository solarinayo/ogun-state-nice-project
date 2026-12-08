process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../src/app');

// These tests need no database: they cover routing, validation and auth guards.
describe('health and routing', () => {
  test('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('unknown route returns 404 JSON', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.error.message).toMatch(/not found/i);
  });
});

describe('POST /api/auth/register validation', () => {
  const valid = {
    email: 'owner@example.com',
    password: 'longenough1',
    full_name: 'Test Owner',
    phone: '+2348012345678',
    roles: ['equipment_owner'],
    onboarding: {
      equipment_owner: {
        business_name: 'Test Hire',
        address: '1 Cluster Road',
        city: 'Abeokuta',
        machine_types: ['Excavators'],
        fleet_size: '1–2 machines',
        has_operator_certification: true,
        has_equipment_insurance: false,
        maintenance_ack: true,
      },
    },
  };

  test('rejects a short password', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...valid, password: 'short' });
    expect(res.status).toBe(400);
  });

  test('rejects an invalid email', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...valid, email: 'nope' });
    expect(res.status).toBe(400);
  });

  test('rejects an empty roles list', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...valid, roles: [] });
    expect(res.status).toBe(400);
  });

  test('does not allow self-registering as admin', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...valid, roles: ['admin'] });
    expect(res.status).toBe(400);
  });

  test('requires onboarding when registering as equipment owner', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...valid, onboarding: undefined });
    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/login validation', () => {
  test('rejects a missing password', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'a@b.com' });
    expect(res.status).toBe(400);
  });
});

describe('auth guards', () => {
  test('GET /api/auth/me without a token is 401', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  test('GET /api/auth/me with a bad token is 401', async () => {
    const res = await request(app).get('/api/auth/me').set('Authorization', 'Bearer not-a-token');
    expect(res.status).toBe(401);
  });

  test('admin routes reject unauthenticated requests', async () => {
    const res = await request(app).get('/api/admin/users');
    expect(res.status).toBe(401);
  });
});
