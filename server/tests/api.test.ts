import { describe, expect, it } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { app } from '../src/app';
import { signToken, verifyToken } from '../src/lib/jwt';

// These tests cover the HTTP layer: routing, authentication, validation and
// error handling. Every request here is answered before any database query
// runs, so no database is needed (locally or in CI).

const authCookie = (role: 'USER' | 'ADMIN' = 'USER') => `token=${signToken({ sub: 'test-user-id', role })}`;

describe('GET /api/health', () => {
  it('responds with ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});

describe('unknown routes', () => {
  it('return a JSON 404', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.message).toContain('/api/does-not-exist');
  });
});

describe('authentication', () => {
  it('rejects protected routes without a cookie', async () => {
    const res = await request(app).get('/api/clients');
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ message: 'Not authenticated' });
  });

  it('rejects a tampered token', async () => {
    const res = await request(app).get('/api/clients').set('Cookie', `${authCookie()}tampered`);
    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/session expired/i);
  });

  it('rejects a token signed with another secret', async () => {
    const forged = jwt.sign({ sub: 'attacker', role: 'ADMIN' }, 'a-completely-different-secret-value!!');
    const res = await request(app).get('/api/stats/dashboard').set('Cookie', `token=${forged}`);
    expect(res.status).toBe(401);
  });

  it('protects project routes too', async () => {
    const res = await request(app).delete('/api/projects/some-id');
    expect(res.status).toBe(401);
  });

  it('logout clears the auth cookie', async () => {
    const res = await request(app).post('/api/auth/logout');
    expect(res.status).toBe(204);
    expect(res.headers['set-cookie']?.[0]).toMatch(/^token=;/);
  });
});

describe('validation', () => {
  it('returns field errors for an invalid registration', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'M', email: 'nope', password: '123' });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Validation failed');
    expect(Object.keys(res.body.errors)).toEqual(expect.arrayContaining(['name', 'email', 'password']));
  });

  it('rejects a login without a password', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'demo@example.com' });
    expect(res.status).toBe(400);
    expect(res.body.errors.password).toBeDefined();
  });

  it('validates a new client before saving it', async () => {
    const res = await request(app).post('/api/clients').set('Cookie', authCookie()).send({ name: '', email: 'x' });
    expect(res.status).toBe(400);
    expect(res.body.errors).toHaveProperty('name');
    expect(res.body.errors).toHaveProperty('email');
  });

  it('validates the client list query', async () => {
    const res = await request(app).get('/api/clients?limit=1000').set('Cookie', authCookie());
    expect(res.status).toBe(400);
    expect(res.body.errors).toHaveProperty('limit');
  });

  it('validates a new project before saving it', async () => {
    const res = await request(app)
      .post('/api/clients/some-client-id/projects')
      .set('Cookie', authCookie())
      .send({ title: 'A', budget: '-100' });

    expect(res.status).toBe(400);
    expect(res.body.errors).toHaveProperty('title');
    expect(res.body.errors).toHaveProperty('budget');
  });

  it('rejects malformed JSON', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": ');
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Invalid JSON body');
  });
});

describe('JWT helpers', () => {
  it('round-trips the user id and role', () => {
    const payload = verifyToken(signToken({ sub: 'user-123', role: 'ADMIN' }));
    expect(payload).toEqual({ sub: 'user-123', role: 'ADMIN' });
  });
});
