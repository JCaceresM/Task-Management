import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import type { CreateTaskInput, UpdateTaskInput } from '@tasks/shared';
import type {
  ITaskRepository,
  TaskEntity,
  TaskFilterParams,
  TaskStatistics,
} from './task.repository.interface';

@Injectable()
export class PrismaTaskRepository implements ITaskRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, data: CreateTaskInput): Promise<TaskEntity> {
    return this.prisma.task.create({ data: { ...data, userId } });
  }

  async findById(id: string, userId: string): Promise<TaskEntity | null> {
    return this.prisma.task.findUnique({ where: { id, userId } });
  }

  async findAll(userId: string, filters: TaskFilterParams): Promise<TaskEntity[]> {
    const where: Record<string, string> = { userId };

    if (filters.status) where.status = filters.status;
    if (filters.priority) where.priority = filters.priority;
    if (filters.assignee) where.assignee = filters.assignee;

    const orderBy = filters.sortBy
      ? { [filters.sortBy]: filters.sortOrder ?? 'asc' }
      : undefined;

    return this.prisma.task.findMany({ where, orderBy });
  }

  async update(id: string, userId: string, data: UpdateTaskInput): Promise<TaskEntity> {
    return this.prisma.task.update({ where: { id, userId }, data });
  }

  async delete(id: string, userId: string): Promise<TaskEntity> {
    return this.prisma.task.delete({ where: { id, userId } });
  }

  async getStatistics(userId: string): Promise<TaskStatistics> {
    const [byStatusGroups, byPriorityGroups] = await Promise.all([
      this.prisma.task.groupBy({
        by: ['status'],
        where: { userId },
        _count: { _all: true },
      }),
      this.prisma.task.groupBy({
        by: ['priority'],
        where: { userId },
        _count: { _all: true },
      }),
    ]);

    const byStatus: Record<string, number> = {};
    for (const group of byStatusGroups) {
      byStatus[group.status] = group._count._all;
    }

    const byPriority: Record<string, number> = {};
    for (const group of byPriorityGroups) {
      byPriority[group.priority] = group._count._all;
    }

    return { byStatus, byPriority };
  }
}
