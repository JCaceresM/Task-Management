import {
  Injectable,
  Inject,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import {
  CreateTaskSchema,
  UpdateTaskSchema,
  TaskFilterSchema,
} from '@tasks/shared';
import type {
  CreateTaskInput,
  UpdateTaskInput,
  TaskFilter,
} from '@tasks/shared';
import { TASK_REPOSITORY } from '../repositories/task.repository.interface';
import type {
  ITaskRepository,
  TaskEntity,
  TaskStatistics,
} from '../repositories/task.repository.interface';

@Injectable()
export class TaskService {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: ITaskRepository,
  ) {}

  async createTask(userId: string, input: CreateTaskInput): Promise<TaskEntity> {
    const parseResult = CreateTaskSchema.safeParse(input);
    if (!parseResult.success) {
      throw new BadRequestException(parseResult.error.errors);
    }
    return this.taskRepository.create(userId, parseResult.data);
  }

  async getTaskById(id: string, userId: string): Promise<TaskEntity> {
    const task = await this.taskRepository.findById(id, userId);
    if (!task) {
      throw new NotFoundException(`Task with ID "${id}" not found`);
    }
    return task;
  }

  async getAllTasks(userId: string, filters: TaskFilter): Promise<TaskEntity[]> {
    const parseResult = TaskFilterSchema.safeParse(filters);
    if (!parseResult.success) {
      throw new BadRequestException(parseResult.error.errors);
    }
    return this.taskRepository.findAll(userId, parseResult.data);
  }

  async updateTask(id: string, userId: string, input: UpdateTaskInput): Promise<TaskEntity> {
    // 1. Validate partial input
    const parseResult = UpdateTaskSchema.safeParse(input);
    if (!parseResult.success) {
      throw new BadRequestException(parseResult.error.errors);
    }

    // 2. Check existence
    await this.getTaskById(id, userId); // throws NotFoundException if missing

    // 3. Delegate update
    return this.taskRepository.update(id, userId, parseResult.data);
  }

  async deleteTask(id: string, userId: string): Promise<TaskEntity> {
    // 1. Check existence
    await this.getTaskById(id, userId); // throws NotFoundException if missing

    // 2. Delegate deletion
    return this.taskRepository.delete(id, userId);
  }

  async getStatistics(userId: string): Promise<TaskStatistics> {
    return this.taskRepository.getStatistics(userId);
  }
}
