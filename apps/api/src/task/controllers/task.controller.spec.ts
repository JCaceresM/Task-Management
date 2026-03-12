import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { TaskController } from './task.controller';
import { TaskService } from '../services/task.service';
import { PrismaService } from '@/prisma/prisma.service';
import type {
  TaskEntity,
  TaskStatistics,
} from '../repositories/task.repository.interface';
import { TaskFilter } from '@tasks/shared';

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

describe('TaskController', () => {
  let controller: TaskController;
  let service: jest.Mocked<TaskService>;

  beforeEach(async () => {
    // We only need to mock the public methods
    const mockService = {
      createTask: jest.fn(),
      getTaskById: jest.fn(),
      getAllTasks: jest.fn(),
      updateTask: jest.fn(),
      deleteTask: jest.fn(),
      getStatistics: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TaskController],
      providers: [
        {
          provide: TaskService,
          useValue: mockService,
        },
        {
          provide: PrismaService, // Injecting actual class type to satisfy Nest DI for IdempotencyInterceptor
          useValue: {
            idempotencyKey: { findUnique: jest.fn(), create: jest.fn(), update: jest.fn() }
          },
        },
      ],
    }).compile();

    controller = module.get<TaskController>(TaskController);
    service = module.get(TaskService);
  });

  // ─────────────────────────────────────────
  // create()
  // ─────────────────────────────────────────

  describe('create()', () => {
    const mockReq = { user: { id: 'user-1' } };

    it('should return the created task', async () => {
      const dto = { title: 'New task' };
      const expected = buildTask({ id: 'new-id', title: 'New task' });
      service.createTask.mockResolvedValue(expected);

      const result = await controller.create(dto, mockReq);

      expect(service.createTask).toHaveBeenCalledWith('user-1', dto);
      expect(result).toEqual(expected);
    });

    // In unit tests for controllers, we mostly test that it correctly handles service responses
    // validation (400 Bad Request) is usually handled by the Pipe at runtime or Service
    it('should propagate Bad Request from service', async () => {
      service.createTask.mockRejectedValue(new BadRequestException());
      await expect(controller.create({ title: 'x' }, mockReq)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  // ─────────────────────────────────────────
  // findAll()
  // ─────────────────────────────────────────

  describe('findAll()', () => {
    const mockReq = { user: { id: 'user-1' } };

    it('should pass query params to the service and return the list of tasks', async () => {
      const queryParams: TaskFilter = { status: 'pending', sortBy: 'dueDate', sortOrder: 'asc' };
      const expected = [buildTask()];
      service.getAllTasks.mockResolvedValue(expected);

      const result = await controller.findAll(queryParams, mockReq);

      expect(service.getAllTasks).toHaveBeenCalledWith('user-1', queryParams);
      expect(result).toEqual(expected);
    });
  });

  // ─────────────────────────────────────────
  // getStatistics()
  // ─────────────────────────────────────────

  describe('getStatistics()', () => {
    const mockReq = { user: { id: 'user-1' } };

    it('should return statistics from the service', async () => {
      const stats: TaskStatistics = {
        byStatus: { pending: 1 },
        byPriority: { high: 1 },
      };
      service.getStatistics.mockResolvedValue(stats);

      const result = await controller.getStatistics(mockReq);

      expect(service.getStatistics).toHaveBeenCalledWith('user-1');
      expect(result).toEqual(stats);
    });
  });

  // ─────────────────────────────────────────
  // findOne()
  // ─────────────────────────────────────────

  describe('findOne()', () => {
    const mockReq = { user: { id: 'user-1' } };

    it('should return the requested task', async () => {
      const expected = buildTask();
      service.getTaskById.mockResolvedValue(expected);

      const result = await controller.findOne('task-1', mockReq);

      expect(service.getTaskById).toHaveBeenCalledWith('task-1', 'user-1');
      expect(result).toEqual(expected);
    });

    it('should propagate NotFoundException if service throws', async () => {
      service.getTaskById.mockRejectedValue(new NotFoundException());
      await expect(controller.findOne('non-existent', mockReq)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  // ─────────────────────────────────────────
  // update()
  // ─────────────────────────────────────────

  describe('update()', () => {
    const mockReq = { user: { id: 'user-1' } };

    it('should pass the id and dto to the service and return the updated task', async () => {
      const dto = { title: 'Updated' };
      const expected = buildTask({ title: 'Updated' });
      service.updateTask.mockResolvedValue(expected);

      const result = await controller.update('task-1', dto, mockReq);

      expect(service.updateTask).toHaveBeenCalledWith('task-1', 'user-1', dto);
      expect(result).toEqual(expected);
    });
  });

  // ─────────────────────────────────────────
  // remove()
  // ─────────────────────────────────────────

  describe('remove()', () => {
    const mockReq = { user: { id: 'user-1' } };

    it('should pass the id to the service and return nothing (204 expectation in integration)', async () => {
      const expected = buildTask();
      service.deleteTask.mockResolvedValue(expected);

      await controller.remove('task-1', mockReq);

      expect(service.deleteTask).toHaveBeenCalledWith('task-1', 'user-1');
    });
  });
});
