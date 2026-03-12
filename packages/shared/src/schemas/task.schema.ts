import { z } from "zod";

// ─────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────

export const TITLE_MIN_LENGTH = 3;
export const TITLE_MAX_LENGTH = 100;
export const DESCRIPTION_MAX_LENGTH = 500;

// ─────────────────────────────────────────────
// Enums
// ─────────────────────────────────────────────

export const TaskStatusEnum = z.enum(["pending", "in-progress", "completed"]);
export type TaskStatus = z.infer<typeof TaskStatusEnum>;

export const TaskPriorityEnum = z.enum(["low", "medium", "high"]);
export type TaskPriority = z.infer<typeof TaskPriorityEnum>;

// ─────────────────────────────────────────────
// Sort enums
// ─────────────────────────────────────────────

export const TaskSortByEnum = z.enum(["dueDate", "priority", "createdAt"]);
export type TaskSortBy = z.infer<typeof TaskSortByEnum>;

export const SortOrderEnum = z.enum(["asc", "desc"]);
export type SortOrder = z.infer<typeof SortOrderEnum>;

// ─────────────────────────────────────────────
// CreateTaskSchema
// ─────────────────────────────────────────────

export const CreateTaskSchema = z.object({
  title: z
    .string()
    .min(
      TITLE_MIN_LENGTH,
      `Title must be at least ${TITLE_MIN_LENGTH} characters`,
    )
    .max(
      TITLE_MAX_LENGTH,
      `Title must be at most ${TITLE_MAX_LENGTH} characters`,
    ),
  description: z
    .string()
    .max(
      DESCRIPTION_MAX_LENGTH,
      `Description must be at most ${DESCRIPTION_MAX_LENGTH} characters`,
    )
    .optional(),
  status: TaskStatusEnum.default("pending"),
  priority: TaskPriorityEnum.default("medium"),
  dueDate: z
    .string()
    .datetime({ message: "Invalid ISO date format" })
    .optional(),
  assignee: z.string().optional(),
});

export type CreateTaskInput = z.input<typeof CreateTaskSchema>;

// ─────────────────────────────────────────────
// UpdateTaskSchema
// ─────────────────────────────────────────────

export const UpdateTaskSchema = CreateTaskSchema.partial();

export type UpdateTaskInput = z.infer<typeof UpdateTaskSchema>;

// ─────────────────────────────────────────────
// TaskFilterSchema
// ─────────────────────────────────────────────

export const TaskFilterSchema = z.object({
  status: TaskStatusEnum.optional(),
  priority: TaskPriorityEnum.optional(),
  assignee: z.string().optional(),
  sortBy: TaskSortByEnum.optional(),
  sortOrder: SortOrderEnum.default("asc"),
});

export type TaskFilter = z.infer<typeof TaskFilterSchema>;

// ─────────────────────────────────────────────
// TaskSchema (full entity, as returned from DB)
// ─────────────────────────────────────────────

export const TaskSchema = z.object({
  id: z.string(),
  title: z.string().min(TITLE_MIN_LENGTH).max(TITLE_MAX_LENGTH),
  description: z.string().max(DESCRIPTION_MAX_LENGTH).optional(),
  status: TaskStatusEnum,
  priority: TaskPriorityEnum,
  dueDate: z.string().datetime().optional(),
  assignee: z.string().optional(),
  userId: z.string(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Task = z.infer<typeof TaskSchema>;
