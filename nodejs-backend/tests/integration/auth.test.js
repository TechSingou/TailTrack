// tests/integration/auth.test.js
process.env.JWT_SECRET    = 'test-secret-at-least-32-characters-long!!';
process.env.COOKIE_SECRET = 'test-cookie-secret-32-characters!!';
process.env.CORS_ORIGIN   = 'http://localhost:5173';
process.env.NODE_ENV      = 'test';

const request  = require('supertest');
const mongoose = require('mongoose');

// Build a minimal Express app without starting the HTTP server
const express      = require('express');
const helmet       = require('helmet');
const cors         = require('cors');
const cookieSession = require('cookie-session');
const rateLimit    = require('express-rate-limit');
const db           = require('../../app/models');

require('../setup'); // MongoMemoryServer lifecycle

let app;

beforeAll(async () => {
  app = express();
  app.use(helmet());
  app.use(cors({ origin: process.env.CORS_ORIGIN, credentials: true }));
  app.use(express.json());
  app.use(cookieSession({ name: 'test-session', keys: [process.env.COOKIE_SECRET] }));

  const noopLimiter = (req, res, next) => next(); // disable rate limit in tests
  require('../../app/routes/auth.routes')(app, noopLimiter);
  require('../../app/routes/user.routes')(app);

  // Seed roles
  await db.role.create([{ name: 'user' }, { name: 'admin' }, { name: 'manager' }]);
});

const validUser = {
  firstName: 'Test',
  email:     'test@example.com',
  password:  'password123',
};

// ─── Signup ───────────────────────────────────────────────────────────────────
describe('POST /api/auth/signup', () => {
  test('201 — registers a new user', async () => {
    const res = await request(app).post('/api/auth/signup').send(validUser);
    expect(res.status).toBe(201);
    expect(res.body.message).toMatch(/successfully/i);
  });

  test('400 — rejects duplicate email', async () => {
    await request(app).post('/api/auth/signup').send(validUser);
    const res = await request(app).post('/api/auth/signup').send(validUser);
    expect(res.status).toBe(400);
  });

  test('400 — rejects missing required fields', async () => {
    const res = await request(app).post('/api/auth/signup').send({ email: 'x@x.com' });
    expect(res.status).toBe(400);
  });

  test('400 — rejects password shorter than 6 chars', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({ ...validUser, password: '123' });
    expect(res.status).toBe(400);
  });
});

// ─── Signin ───────────────────────────────────────────────────────────────────
describe('POST /api/auth/signin', () => {
  beforeEach(async () => {
    await request(app).post('/api/auth/signup').send(validUser);
  });

  test('200 — returns accessToken on valid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/signin')
      .send({ email: validUser.email, password: validUser.password });
    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBeDefined();
    expect(res.body.email).toBe(validUser.email);
  });

  test('401 — rejects wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/signin')
      .send({ email: validUser.email, password: 'wrongpass' });
    expect(res.status).toBe(401);
  });

  test('404 — rejects unknown email', async () => {
    const res = await request(app)
      .post('/api/auth/signin')
      .send({ email: 'nobody@example.com', password: 'password123' });
    expect(res.status).toBe(404);
  });

  test('400 — rejects missing fields', async () => {
    const res = await request(app).post('/api/auth/signin').send({});
    expect(res.status).toBe(400);
  });
});

// ─── Protected route ──────────────────────────────────────────────────────────
describe('GET /api/test/user', () => {
  let token;

  beforeEach(async () => {
    await request(app).post('/api/auth/signup').send(validUser);
    const signinRes = await request(app)
      .post('/api/auth/signin')
      .send({ email: validUser.email, password: validUser.password });
    token = signinRes.body.accessToken;
  });

  test('200 — returns content with valid token', async () => {
    const res = await request(app)
      .get('/api/test/user')
      .set('x-access-token', token);
    expect(res.status).toBe(200);
  });

  test('403 — rejects request with no token', async () => {
    const res = await request(app).get('/api/test/user');
    expect(res.status).toBe(403);
  });

  test('401 — rejects request with invalid token', async () => {
    const res = await request(app)
      .get('/api/test/user')
      .set('x-access-token', 'not.a.real.token');
    expect(res.status).toBe(401);
  });
});

// ─── Signout ──────────────────────────────────────────────────────────────────
describe('POST /api/auth/signout', () => {
  test('200 — clears session', async () => {
    const res = await request(app).post('/api/auth/signout');
    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/signed out/i);
  });
});
