import { Test, TestingModule } from '@nestjs/testing';
import { mockDeep, DeepMockProxy } from 'jest-mock-extended';
import { PrismaService } from '../../prisma/prisma.service';
import { PrismaTaskRepository } from './task.repository';
import type { TaskEntity } from './task.repository.interface';

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────

const now = new Date('2026-01-15T10:00:00.000Z');
const later = new Date('2026-01-16T10:00:00.000Z');

function buildTask(overrides: Partial<TaskEntity> = {}): TaskEntity {
  return {
    id: 'task-1',
    title: 'Test task',
    description: 'A test description',
    status: 'pending',
    priority: 'medium',
    dueDate: new Date('2026-06-15T00:00:00.000Z'),
    assignee: 'user-42',
    userId: 'user-1',
    createdAt: now,
    updatedAt: later,
    ...overrides,
  };
}

// ─────────────────────────────────────────────
// Tests
// ─────────────────────────────────────────────

describe('PrismaTaskRepository', () => {
  let repository: PrismaTaskRepository;
  let prisma: DeepMockProxy<PrismaService>;

  beforeEach(async () => {
    prisma = mockDeep<PrismaService>();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaTaskRepository,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    repository = module.get<PrismaTaskRepository>(PrismaTaskRepository);
  });

  // ─────────────────────────────────────────
  // create()
  // ─────────────────────────────────────────

  describe('create()', () => {
    it('should call prisma.task.create with the correct data and return the entity', async () => {
      const input = {
        title: 'New task',
        description: 'Desc',
        status: 'pending' as const,
        priority: 'high' as const,
      };
      const expected = buildTask({
        id: 'new-id',
        title: 'New task',
        priority: 'high',
      });
      prisma.task.create.mockResolvedValue(expected);

      const result = await repository.create('user-1', input);

      expect(prisma.task.create).toHaveBeenCalledWith({ data: { ...input, userId: 'user-1' } });
      expect(result).toEqual(expected);
    });

    it('should return an entity with id, createdAt, and updatedAt', async () => {
      const input = { title: 'Minimal' };
      const expected = buildTask({ id: 'gen-id', title: 'Minimal' });
      prisma.task.create.mockResolvedValue(expected);

      const result = await repository.create('user-1', input);

      expect(result.id).toBeDefined();
      expect(result.createdAt).toBeInstanceOf(Date);
      expect(result.updatedAt).toBeInstanceOf(Date);
    });
  });

  // ─────────────────────────────────────────
  // findById()
  // ─────────────────────────────────────────

  describe('findById()', () => {
    it('should return the task when it exists', async () => {
      const task = buildTask();
      prisma.task.findUnique.mockResolvedValue(task);

      const result = await repository.findById('task-1', 'user-1');

      expect(prisma.task.findUnique).toHaveBeenCalledWith({
        where: { id: 'task-1', userId: 'user-1' },
      });
      expect(result).toEqual(task);
    });

    it('should return null when the task does not exist', async () => {
      prisma.task.findUnique.mockResolvedValue(null);

      const result = await repository.findById('non-existent', 'user-1');

      expect(result).toBeNull();
    });
  });

  // ─────────────────────────────────────────
  // findAll()
  // ─────────────────────────────────────────

  describe('findAll()', () => {
    it('should return all tasks when no filters are provided', async () => {
      const tasks = [buildTask(), buildTask({ id: 'task-2' })];
      prisma.task.findMany.mockResolvedValue(tasks);

      const result = await repository.findAll('user-1', {});

      expect(prisma.task.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        orderBy: undefined,
      });
      expect(result).toHaveLength(2);
    });

    it('should filter by status', async () => {
      prisma.task.findMany.mockResolvedValue([]);

      await repository.findAll('user-1', { status: 'completed' });

      expect(prisma.task.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ status: 'completed', userId: 'user-1' }),
        }),
      );
    });

    it('should filter by priority', async () => {
      prisma.task.findMany.mockResolvedValue([]);

      await repository.findAll('user-1', { priority: 'high' });

      expect(prisma.task.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ priority: 'high', userId: 'user-1' }),
        }),
      );
    });

    it('should filter by assignee', async () => {
      prisma.task.findMany.mockResolvedValue([]);

      await repository.findAll('user-1', { assignee: 'user-42' });

      expect(prisma.task.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ assignee: 'user-42', userId: 'user-1' }),
        }),
      );
    });

    it('should sort by dueDate ascending by default', async () => {
      prisma.task.findMany.mockResolvedValue([]);

      await repository.findAll('user-1', { sortBy: 'dueDate' });

      expect(prisma.task.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { dueDate: 'asc' },
        }),
      );
    });

    it('should sort by dueDate descending', async () => {
      prisma.task.findMany.mockResolvedValue([]);

      await repository.findAll('user-1', { sortBy: 'dueDate', sortOrder: 'desc' });

      expect(prisma.task.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { dueDate: 'desc' },
        }),
      );
    });

    it('should sort by priority', async () => {
      prisma.task.findMany.mockResolvedValue([]);

      await repository.findAll('user-1', { sortBy: 'priority', sortOrder: 'asc' });

      expect(prisma.task.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { priority: 'asc' },
        }),
      );
    });

    it('should sort by createdAt', async () => {
      prisma.task.findMany.mockResolvedValue([]);

      await repository.findAll('user-1', { sortBy: 'createdAt', sortOrder: 'desc' });

      expect(prisma.task.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { createdAt: 'desc' },
        }),
      );
    });

    it('should combine filters and sorting', async () => {
      prisma.task.findMany.mockResolvedValue([]);

      await repository.findAll('user-1', {
        status: 'in-progress',
        priority: 'high',
        sortBy: 'dueDate',
        sortOrder: 'asc',
      });

      expect(prisma.task.findMany).toHaveBeenCalledWith({
        where: { status: 'in-progress', priority: 'high', userId: 'user-1' },
        orderBy: { dueDate: 'asc' },
      });
    });
  });

  // ─────────────────────────────────────────
  // update()
  // ─────────────────────────────────────────

  describe('update()', () => {
    it('should call prisma.task.update with correct where + data and return the updated entity', async () => {
      const updated = buildTask({ title: 'Updated title' });
      prisma.task.update.mockResolvedValue(updated);

      const result = await repository.update('task-1', 'user-1', {
        title: 'Updated title',
      });

      expect(prisma.task.update).toHaveBeenCalledWith({
        where: { id: 'task-1', userId: 'user-1' },
        data: { title: 'Updated title' },
      });
      expect(result.title).toBe('Updated title');
    });

    it('should throw when the task does not exist', async () => {
      prisma.task.update.mockRejectedValue(
        new Error('Record to update not found.'),
      );

      await expect(
        repository.update('non-existent', 'user-1', { title: 'New' }),
      ).rejects.toThrow();
    });
  });

  // ─────────────────────────────────────────
  // delete()
  // ─────────────────────────────────────────

  describe('delete()', () => {
    it('should call prisma.task.delete and return the deleted entity', async () => {
      const deleted = buildTask();
      prisma.task.delete.mockResolvedValue(deleted);

      const result = await repository.delete('task-1', 'user-1');

      expect(prisma.task.delete).toHaveBeenCalledWith({
        where: { id: 'task-1', userId: 'user-1' },
      });
      expect(result).toEqual(deleted);
    });

    it('should throw when the task does not exist', async () => {
      prisma.task.delete.mockRejectedValue(
        new Error('Record to delete does not exist.'),
      );

      await expect(repository.delete('non-existent', 'user-1')).rejects.toThrow();
    });
  });

  // ─────────────────────────────────────────
  // getStatistics()
  // ─────────────────────────────────────────

  describe('getStatistics()', () => {
    it('should return tasks grouped by status', async () => {
      prisma.task.groupBy
        .mockResolvedValueOnce([
          { status: 'pending', _count: { _all: 3 } },
          { status: 'in-progress', _count: { _all: 2 } },
          { status: 'completed', _count: { _all: 5 } },
        ] as never)
        .mockResolvedValueOnce([
          { priority: 'low', _count: { _all: 1 } },
          { priority: 'medium', _count: { _all: 4 } },
          { priority: 'high', _count: { _all: 5 } },
        ] as never);

      const result = await repository.getStatistics('user-1');

      expect(result.byStatus).toEqual({
        pending: 3,
        'in-progress': 2,
        completed: 5,
      });
    });

    it('should return tasks grouped by priority', async () => {
      prisma.task.groupBy
        .mockResolvedValueOnce([
          { status: 'pending', _count: { _all: 3 } },
        ] as never)
        .mockResolvedValueOnce([
          { priority: 'low', _count: { _all: 1 } },
          { priority: 'medium', _count: { _all: 4 } },
          { priority: 'high', _count: { _all: 5 } },
        ] as never);

      const result = await repository.getStatistics('user-1');

      expect(result.byPriority).toEqual({
        low: 1,
        medium: 4,
        high: 5,
      });
    });

    it('should call groupBy for both status and priority', async () => {
      prisma.task.groupBy
        .mockResolvedValueOnce([] as never)
        .mockResolvedValueOnce([] as never);

      await repository.getStatistics('user-1');

      expect(prisma.task.groupBy).toHaveBeenCalledTimes(2);
      expect(prisma.task.groupBy).toHaveBeenCalledWith({
        by: ['status'],
        where: { userId: 'user-1' },
        _count: { _all: true },
      });
      expect(prisma.task.groupBy).toHaveBeenCalledWith({
        by: ['priority'],
        where: { userId: 'user-1' },
        _count: { _all: true },
      });
    });
  });
});
