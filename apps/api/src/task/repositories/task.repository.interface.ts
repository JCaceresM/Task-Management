import type { CreateTaskInput, UpdateTaskInput } from '@tasks/shared';

// ─────────────────────────────────────────────
// Domain types used by the repository layer
// ─────────────────────────────────────────────

/** Filters accepted by findAll() */
export interface TaskFilterParams {
  status?: string;
  priority?: string;
  assignee?: string;
  sortBy?: 'dueDate' | 'priority' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

/** Statistics returned by getStatistics() */
export interface TaskStatistics {
  byStatus: Record<string, number>;
  byPriority: Record<string, number>;
}

/** Domain entity — mirrors the shared Task type but uses Date objects for timestamps */
export interface TaskEntity {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  dueDate: Date | null;
  assignee: string | null;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

// ─────────────────────────────────────────────
// Repository interface (port)
// ─────────────────────────────────────────────

export const TASK_REPOSITORY = Symbol('TASK_REPOSITORY');

export interface ITaskRepository {
  create(userId: string, data: CreateTaskInput): Promise<TaskEntity>;
  findById(id: string, userId: string): Promise<TaskEntity | null>;
  findAll(userId: string, filters: TaskFilterParams): Promise<TaskEntity[]>;
  update(id: string, userId: string, data: UpdateTaskInput): Promise<TaskEntity>;
  delete(id: string, userId: string): Promise<TaskEntity>;
  getStatistics(userId: string): Promise<TaskStatistics>;
}
