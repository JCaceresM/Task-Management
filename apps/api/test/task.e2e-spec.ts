import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { setupApp } from '../src/common/bootstrap';

describe('TaskController (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let jwtService: JwtService;
  let validToken: string;
  let testUserId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    setupApp(app);
    await app.init();

    prisma = moduleFixture.get<PrismaService>(PrismaService);
    jwtService = moduleFixture.get<JwtService>(JwtService);
    
    // Seed a test user required for the foreign key constraints
    await prisma.task.deleteMany({});
    await prisma.user.deleteMany({ where: { email: 'task-e2e-tester@example.com' } });
    
    const user = await prisma.user.create({
      data: {
        email: 'task-e2e-tester@example.com',
        password: 'hashed_password_dummy',
        name: 'Task Tester',
      }
    });
    testUserId = user.id;
    validToken = `Bearer ${jwtService.sign({ sub: user.id, email: user.email })}`;
  });

  beforeEach(async () => {
    if (prisma) {
      await prisma.task.deleteMany({});
    }
  });

  afterAll(async () => {
    if (prisma) {
      await prisma.task.deleteMany({});
      if (testUserId) {
        await prisma.user.delete({ where: { id: testUserId } });
      }
      await prisma.$disconnect();
    }
    if (app) {
      await app.close();
    }
  });

  describe('/api/tasks (POST)', () => {
    it('should create a task (201)', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/tasks')
        .set('Authorization', validToken)
        .send({
          title: 'E2E Test Task',
          priority: 'high',
        })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.title).toBe('E2E Test Task');
      expect(response.body.status).toBe('pending');
      expect(response.body.priority).toBe('high');
      expect(response.body.userId).toBe(testUserId);
    });

    it('should return 400 Validation Error for bad payload', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/tasks')
        .set('Authorization', validToken)
        .send({
          title: 'ab', // too short
          priority: 'INVALID',
        })
        .expect(400);

      expect(response.body).toHaveProperty('errors');
    });
  });

  describe('/api/tasks (GET)', () => {
    it('should return list of tasks for the user', async () => {
      // Seed some tasks
      await prisma.task.createMany({
        data: [
          { title: 'Task 1', status: 'pending', priority: 'medium', userId: testUserId },
          { title: 'Task 2', status: 'completed', priority: 'high', userId: testUserId },
        ],
      });

      const response = await request(app.getHttpServer())
        .get('/api/tasks')
        .set('Authorization', validToken)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body).toHaveLength(2);
    });

    it('should filter tasks by status and priority', async () => {
      await prisma.task.createMany({
        data: [
          { title: 'Task 1', status: 'pending', priority: 'high', userId: testUserId },
          { title: 'Task 2', status: 'completed', priority: 'high', userId: testUserId },
          { title: 'Task 3', status: 'completed', priority: 'low', userId: testUserId },
        ],
      });

      const response = await request(app.getHttpServer())
        .get('/api/tasks')
        .set('Authorization', validToken)
        .query({ status: 'completed', priority: 'high' })
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].title).toBe('Task 2');
    });
  });

  describe('/api/tasks/:id (GET)', () => {
    it('should return task by id', async () => {
      const task = await prisma.task.create({
        data: { title: 'Find Me', userId: testUserId },
      });

      const response = await request(app.getHttpServer())
        .get(`/api/tasks/${task.id}`)
        .set('Authorization', validToken)
        .expect(200);

      expect(response.body.id).toBe(task.id);
      expect(response.body.title).toBe('Find Me');
    });

    it('should return 404 if not found', async () => {
      await request(app.getHttpServer())
        .get('/api/tasks/b7f14b31-591d-4eb8-a149-5b68b753f2c5')
        .set('Authorization', validToken)
        .expect(404);
    });
  });

  describe('/api/tasks/:id (PATCH)', () => {
    it('should update a task', async () => {
      const task = await prisma.task.create({
        data: { title: 'Old Title', status: 'pending', userId: testUserId },
      });

      const response = await request(app.getHttpServer())
        .patch(`/api/tasks/${task.id}`)
        .set('Authorization', validToken)
        .send({ title: 'New Title', status: 'completed' })
        .expect(200);

      expect(response.body.title).toBe('New Title');
      expect(response.body.status).toBe('completed');
    });

    it('should return 400 for bad update payload', async () => {
      const task = await prisma.task.create({
        data: { title: 'Old Title', status: 'pending', userId: testUserId },
      });

      await request(app.getHttpServer())
        .patch(`/api/tasks/${task.id}`)
        .set('Authorization', validToken)
        .send({ status: 'invalid_status' })
        .expect(400);
    });

    it('should return 404 for non-existent update', async () => {
      await request(app.getHttpServer())
        .patch('/api/tasks/b7f14b31-591d-4eb8-a149-5b68b753f2c5')
        .set('Authorization', validToken)
        .send({ title: 'New' })
        .expect(404);
    });
  });

  describe('/api/tasks/:id (DELETE)', () => {
    it('should delete a task and return 204', async () => {
      const task = await prisma.task.create({
        data: { title: 'Delete Me', userId: testUserId },
      });

      await request(app.getHttpServer())
        .delete(`/api/tasks/${task.id}`)
        .set('Authorization', validToken)
        .expect(204);

      // Verify it's gone
      const found = await prisma.task.findUnique({ where: { id: task.id } });
      expect(found).toBeNull();
    });

    it('should return 404 if not found on delete', async () => {
      await request(app.getHttpServer())
        .delete('/api/tasks/b7f14b31-591d-4eb8-a149-5b68b753f2c5')
        .set('Authorization', validToken)
        .expect(404);
    });
  });

  describe('/api/tasks/statistics (GET)', () => {
    it('should return grouped statistics', async () => {
      await prisma.task.createMany({
        data: [
          { title: 'T1', status: 'pending', priority: 'high', userId: testUserId },
          { title: 'T2', status: 'pending', priority: 'low', userId: testUserId },
          { title: 'T3', status: 'completed', priority: 'high', userId: testUserId },
        ],
      });

      const response = await request(app.getHttpServer())
        .get('/api/tasks/statistics')
        .set('Authorization', validToken)
        .expect(200);

      expect(response.body.byStatus).toEqual({
        pending: 2,
        completed: 1,
      });

      expect(response.body.byPriority).toEqual({
        high: 2,
        low: 1,
      });
    });
  });
});
