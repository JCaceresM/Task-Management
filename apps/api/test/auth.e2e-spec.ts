import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '@/app.module';
import { setupApp } from '@/common/bootstrap';

describe('AuthController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    setupApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/api/auth (Authentication boundaries)', () => {
    const uniqueEmail = `e2e_test_${Date.now()}@example.com`;
    const password = 'securepassword123';
    let accessToken = '';

    it('POST /api/auth/register - successfully registers', async () => {
      const resp = await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          email: uniqueEmail,
          password: password,
          name: 'E2E Tester',
        })
        .expect(201);

      expect(resp.body).toHaveProperty('access_token');
      expect(resp.body).toHaveProperty('user');
      expect((resp.body as { user: { email: string } }).user.email).toBe(
        uniqueEmail,
      );
      accessToken = (resp.body as { access_token: string }).access_token;
    });

    it('POST /api/auth/register - blocks duplicate emails', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          email: uniqueEmail,
          password,
        })
        .expect(409);
    });

    it('POST /api/auth/login - accepts valid credentials', async () => {
      const resp = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: uniqueEmail,
          password: password,
        })
        .expect(200);

      expect(resp.body).toHaveProperty('access_token');
      expect(typeof resp.body.access_token).toBe('string');
      accessToken = resp.body.access_token;
    });

    it('POST /api/auth/login - rejects invalid credentials', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: uniqueEmail,
          password: 'wrong_password',
        })
        .expect(401);
    });

    it('GET /api/user/whoami - rejects request without token', async () => {
      await request(app.getHttpServer()).get('/api/user/whoami').expect(401);
    });

    it('GET /api/user/whoami - returns current user with valid token', async () => {
      const resp = await request(app.getHttpServer())
        .get('/api/user/whoami')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(resp.body).toEqual({
        id: expect.any(String),
        email: uniqueEmail,
        name: 'E2E Tester',
      });
    });
  });
});
