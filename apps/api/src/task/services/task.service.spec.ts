import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { TaskService } from './task.service';
import { TASK_REPOSITORY } from '../repositories/task.repository.interface';
import type {
  ITaskRepository,
  TaskEntity,
  TaskStatistics,
} from '../repositories/task.repository.interface';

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

function createMockRepository(): jest.Mocked<ITaskRepository> {
  return {
    create: jest.fn(),
    findById: jest.fn(),
    findAll: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    getStatistics: jest.fn(),
  };
}

// ─────────────────────────────────────────────
// Tests
// ─────────────────────────────────────────────

describe('TaskService', () => {
  let service: TaskService;
  let repository: jest.Mocked<ITaskRepository>;

  beforeEach(async () => {
    repository = createMockRepository();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TaskService,
        { provide: TASK_REPOSITORY, useValue: repository },
      ],
    }).compile();

    service = module.get<TaskService>(TaskService);
  });

  // ─────────────────────────────────────────
  // createTask()
  // ─────────────────────────────────────────

  describe('createTask()', () => {
    it('should validate input and delegate to repository', async () => {
      const input = { title: 'New task', priority: 'high' as const };
      const expected = buildTask({
        id: 'new-id',
        title: 'New task',
        priority: 'high',
        userId: 'user-1',
      });
      repository.create.mockResolvedValue(expected);

      const result = await service.createTask('user-1', input);

      expect(repository.create).toHaveBeenCalledWith(
        'user-1',
        expect.objectContaining({
          title: 'New task',
          priority: 'high',
          status: 'pending', // default
        }),
      );
      expect(result).toEqual(expected);
    });

    it('should throw BadRequestException for invalid input (title too short)', async () => {
      await expect(service.createTask('user-1', { title: 'ab' })).rejects.toThrow(
        BadRequestException,
      );
      expect(repository.create).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException for invalid input (invalid status)', async () => {
      await expect(
        service.createTask('user-1', {
          title: 'Valid title',
          status: 'invalid' as never,
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when title is missing', async () => {
      await expect(service.createTask('user-1', {} as never)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  // ─────────────────────────────────────────
  // getTaskById()
  // ─────────────────────────────────────────

  describe('getTaskById()', () => {
    it('should return the task from the repository', async () => {
      const task = buildTask();
      repository.findById.mockResolvedValue(task);

      const result = await service.getTaskById('task-1', 'user-1');

      expect(repository.findById).toHaveBeenCalledWith('task-1', 'user-1');
      expect(result).toEqual(task);
    });

    it('should throw NotFoundException when the task does not exist', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(service.getTaskById('non-existent', 'user-1')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  // ─────────────────────────────────────────
  // getAllTasks()
  // ─────────────────────────────────────────

  describe('getAllTasks()', () => {
    it('should pass validated filters to the repository', async () => {
      const tasks = [buildTask(), buildTask({ id: 'task-2' })];
      repository.findAll.mockResolvedValue(tasks);

      const result = await service.getAllTasks('user-1', {
        status: 'pending',
        sortBy: 'createdAt',
        sortOrder: 'desc',
      });

      expect(repository.findAll).toHaveBeenCalledWith(
        'user-1',
        expect.objectContaining({
          status: 'pending',
          sortBy: 'createdAt',
          sortOrder: 'desc',
        }),
      );
      expect(result).toHaveLength(2);
    });

    it('should return an empty list when no tasks match', async () => {
      repository.findAll.mockResolvedValue([]);

      const result = await service.getAllTasks('user-1', { sortOrder: 'asc' });

      expect(result).toEqual([]);
    });

    it('should throw BadRequestException for invalid filter values', async () => {
      await expect(
        service.getAllTasks('user-1', { status: 'invalid' as never, sortOrder: 'asc' }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException for invalid sort fields', async () => {
      await expect(
        service.getAllTasks('user-1', { sortBy: 'title' as never, sortOrder: 'asc' }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  // ─────────────────────────────────────────
  // updateTask()
  // ─────────────────────────────────────────

  describe('updateTask()', () => {
    it('should validate partial input and delegate to repository', async () => {
      const updated = buildTask({ title: 'Updated' });
      repository.findById.mockResolvedValue(buildTask());
      repository.update.mockResolvedValue(updated);

      const result = await service.updateTask('task-1', 'user-1', { title: 'Updated' });

      expect(repository.update).toHaveBeenCalledWith('task-1', 'user-1', {
        title: 'Updated',
      });
      expect(result.title).toBe('Updated');
    });

    it('should throw NotFoundException when the task does not exist', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(
        service.updateTask('non-existent', 'user-1', { title: 'Updated' }),
      ).rejects.toThrow(NotFoundException);
      expect(repository.update).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException for invalid update data', async () => {
      await expect(
        service.updateTask('task-1', 'user-1', { title: 'ab' }),
      ).rejects.toThrow(BadRequestException);
      expect(repository.update).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException for invalid status in update', async () => {
      await expect(
        service.updateTask('task-1', 'user-1', { status: 'done' as never }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  // ─────────────────────────────────────────
  // deleteTask()
  // ─────────────────────────────────────────

  describe('deleteTask()', () => {
    it('should check existence and delegate to repository', async () => {
      const task = buildTask();
      repository.findById.mockResolvedValue(task);
      repository.delete.mockResolvedValue(task);

      await service.deleteTask('task-1', 'user-1');

      expect(repository.findById).toHaveBeenCalledWith('task-1', 'user-1');
      expect(repository.delete).toHaveBeenCalledWith('task-1', 'user-1');
    });

    it('should throw NotFoundException when the task does not exist', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(service.deleteTask('non-existent', 'user-1')).rejects.toThrow(
        NotFoundException,
      );
      expect(repository.delete).not.toHaveBeenCalled();
    });
  });

  // ─────────────────────────────────────────
  // getStatistics()
  // ─────────────────────────────────────────

  describe('getStatistics()', () => {
    it('should return statistics from the repository', async () => {
      const stats: TaskStatistics = {
        byStatus: { pending: 3, 'in-progress': 2, completed: 5 },
        byPriority: { low: 1, medium: 4, high: 5 },
      };
      repository.getStatistics.mockResolvedValue(stats);

      const result = await service.getStatistics('user-1');

      expect(repository.getStatistics).toHaveBeenCalledWith('user-1');
      expect(result).toEqual(stats);
    });
  });
});
