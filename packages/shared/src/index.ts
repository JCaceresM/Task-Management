// @tasks/shared — Single source of truth for schemas, types, and validations
export {
  // Constants
  TITLE_MIN_LENGTH,
  TITLE_MAX_LENGTH,
  DESCRIPTION_MAX_LENGTH,
  // Enums
  TaskStatusEnum,
  TaskPriorityEnum,
  TaskSortByEnum,
  SortOrderEnum,
  // Schemas
  CreateTaskSchema,
  UpdateTaskSchema,
  TaskFilterSchema,
  TaskSchema,
} from "./schemas/task.schema.js";

export type {
  TaskStatus,
  TaskPriority,
  TaskSortBy,
  SortOrder,
  CreateTaskInput,
  UpdateTaskInput,
  TaskFilter,
  Task,
} from "./schemas/task.schema.js";

export {
  LoginSchema,
  RegisterSchema,
  AuthResponseSchema,
} from "./schemas/auth.schema.js";

export type {
  LoginInput,
  RegisterInput,
  AuthResponse,
} from "./schemas/auth.schema.js";

export { UserSchema, CreateUserSchema } from "./schemas/user.schema.js";

export type { User, CreateUserInput } from "./schemas/user.schema.js";
