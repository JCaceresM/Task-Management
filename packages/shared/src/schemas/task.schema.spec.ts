import { describe, it, expect } from "vitest";
import {
  TaskStatusEnum,
  TaskPriorityEnum,
  CreateTaskSchema,
  UpdateTaskSchema,
  TaskFilterSchema,
  TaskSchema,
  TITLE_MIN_LENGTH,
  TITLE_MAX_LENGTH,
  DESCRIPTION_MAX_LENGTH,
} from "./task.schema.js";
import type {
  CreateTaskInput,
  UpdateTaskInput,
  TaskFilter,
  Task,
} from "./task.schema.js";

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────

const validCreatePayload: CreateTaskInput = {
  title: "Implement user auth",
  description: "Add JWT-based authentication",
  status: "pending",
  priority: "high",
  dueDate: "2026-12-31T00:00:00.000Z",
  assignee: "user-42",
};

// ─────────────────────────────────────────────
// Enums
// ─────────────────────────────────────────────

describe("TaskStatusEnum", () => {
  it.each(["pending", "in-progress", "completed"] as const)(
    'should accept valid status "%s"',
    (status) => {
      expect(TaskStatusEnum.parse(status)).toBe(status);
    },
  );

  it("should reject an invalid status", () => {
    expect(() => TaskStatusEnum.parse("archived")).toThrow();
  });

  it("should reject an empty string", () => {
    expect(() => TaskStatusEnum.parse("")).toThrow();
  });
});

describe("TaskPriorityEnum", () => {
  it.each(["low", "medium", "high"] as const)(
    'should accept valid priority "%s"',
    (priority) => {
      expect(TaskPriorityEnum.parse(priority)).toBe(priority);
    },
  );

  it("should reject an invalid priority", () => {
    expect(() => TaskPriorityEnum.parse("critical")).toThrow();
  });

  it("should reject an empty string", () => {
    expect(() => TaskPriorityEnum.parse("")).toThrow();
  });
});

// ─────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────

describe("Validation Constants", () => {
  it("should export TITLE_MIN_LENGTH as 3", () => {
    expect(TITLE_MIN_LENGTH).toBe(3);
  });

  it("should export TITLE_MAX_LENGTH as 100", () => {
    expect(TITLE_MAX_LENGTH).toBe(100);
  });

  it("should export DESCRIPTION_MAX_LENGTH as 500", () => {
    expect(DESCRIPTION_MAX_LENGTH).toBe(500);
  });
});

// ─────────────────────────────────────────────
// CreateTaskSchema
// ─────────────────────────────────────────────

describe("CreateTaskSchema", () => {
  describe("valid payloads", () => {
    it("should accept a full valid payload", () => {
      const result = CreateTaskSchema.safeParse(validCreatePayload);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.title).toBe(validCreatePayload.title);
        expect(result.data.status).toBe("pending");
        expect(result.data.priority).toBe("high");
      }
    });

    it("should accept a minimal payload (title only)", () => {
      const result = CreateTaskSchema.safeParse({ title: "Buy groceries" });
      expect(result.success).toBe(true);
    });

    it("should accept a title with exactly TITLE_MIN_LENGTH characters", () => {
      const result = CreateTaskSchema.safeParse({ title: "abc" });
      expect(result.success).toBe(true);
    });

    it("should accept a title with exactly TITLE_MAX_LENGTH characters", () => {
      const result = CreateTaskSchema.safeParse({ title: "a".repeat(100) });
      expect(result.success).toBe(true);
    });

    it('should default status to "pending" when omitted', () => {
      const result = CreateTaskSchema.safeParse({ title: "Test task" });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.status).toBe("pending");
      }
    });

    it('should default priority to "medium" when omitted', () => {
      const result = CreateTaskSchema.safeParse({ title: "Test task" });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.priority).toBe("medium");
      }
    });
  });

  describe("title validation", () => {
    it("should reject when title is missing", () => {
      const result = CreateTaskSchema.safeParse({});
      expect(result.success).toBe(false);
    });

    it("should reject a title shorter than TITLE_MIN_LENGTH", () => {
      const result = CreateTaskSchema.safeParse({ title: "ab" });
      expect(result.success).toBe(false);
    });

    it("should reject a title longer than TITLE_MAX_LENGTH", () => {
      const result = CreateTaskSchema.safeParse({ title: "a".repeat(101) });
      expect(result.success).toBe(false);
    });

    it("should reject an empty title", () => {
      const result = CreateTaskSchema.safeParse({ title: "" });
      expect(result.success).toBe(false);
    });

    it("should reject a non-string title", () => {
      const result = CreateTaskSchema.safeParse({ title: 123 });
      expect(result.success).toBe(false);
    });
  });

  describe("description validation", () => {
    it("should accept a description within limits", () => {
      const result = CreateTaskSchema.safeParse({
        title: "Test",
        description: "A valid description",
      });
      expect(result.success).toBe(true);
    });

    it("should reject a description exceeding DESCRIPTION_MAX_LENGTH", () => {
      const result = CreateTaskSchema.safeParse({
        title: "Test",
        description: "x".repeat(501),
      });
      expect(result.success).toBe(false);
    });

    it("should accept when description is omitted", () => {
      const result = CreateTaskSchema.safeParse({ title: "Test" });
      expect(result.success).toBe(true);
    });
  });

  describe("status validation", () => {
    it("should reject an invalid status value", () => {
      const result = CreateTaskSchema.safeParse({
        title: "Test",
        status: "archived",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("priority validation", () => {
    it("should reject an invalid priority value", () => {
      const result = CreateTaskSchema.safeParse({
        title: "Test",
        priority: "ultra",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("dueDate validation", () => {
    it("should accept a valid ISO date string", () => {
      const result = CreateTaskSchema.safeParse({
        title: "Test",
        dueDate: "2026-06-15T10:30:00.000Z",
      });
      expect(result.success).toBe(true);
    });

    it("should reject an invalid date format", () => {
      const result = CreateTaskSchema.safeParse({
        title: "Test",
        dueDate: "not-a-date",
      });
      expect(result.success).toBe(false);
    });

    it("should accept when dueDate is omitted", () => {
      const result = CreateTaskSchema.safeParse({ title: "Test" });
      expect(result.success).toBe(true);
    });
  });

  describe("assignee validation", () => {
    it("should accept a valid assignee string", () => {
      const result = CreateTaskSchema.safeParse({
        title: "Test",
        assignee: "user-42",
      });
      expect(result.success).toBe(true);
    });

    it("should accept when assignee is omitted", () => {
      const result = CreateTaskSchema.safeParse({ title: "Test" });
      expect(result.success).toBe(true);
    });
  });
});

// ─────────────────────────────────────────────
// UpdateTaskSchema
// ─────────────────────────────────────────────

describe("UpdateTaskSchema", () => {
  it("should accept a partial update (title only)", () => {
    const result = UpdateTaskSchema.safeParse({ title: "Updated title" });
    expect(result.success).toBe(true);
  });

  it("should accept all fields", () => {
    const result = UpdateTaskSchema.safeParse({
      title: "Updated",
      description: "New desc",
      status: "completed",
      priority: "low",
      dueDate: "2027-01-01T00:00:00.000Z",
      assignee: "user-99",
    });
    expect(result.success).toBe(true);
  });

  it("should accept an empty object (no fields to update)", () => {
    const result = UpdateTaskSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("should reject a title shorter than TITLE_MIN_LENGTH", () => {
    const result = UpdateTaskSchema.safeParse({ title: "ab" });
    expect(result.success).toBe(false);
  });

  it("should reject a title longer than TITLE_MAX_LENGTH", () => {
    const result = UpdateTaskSchema.safeParse({ title: "a".repeat(101) });
    expect(result.success).toBe(false);
  });

  it("should reject an invalid status", () => {
    const result = UpdateTaskSchema.safeParse({ status: "done" });
    expect(result.success).toBe(false);
  });

  it("should reject an invalid priority", () => {
    const result = UpdateTaskSchema.safeParse({ priority: "urgent" });
    expect(result.success).toBe(false);
  });

  it("should reject an invalid dueDate", () => {
    const result = UpdateTaskSchema.safeParse({ dueDate: "tomorrow" });
    expect(result.success).toBe(false);
  });

  it("should reject a description exceeding max length", () => {
    const result = UpdateTaskSchema.safeParse({
      description: "x".repeat(501),
    });
    expect(result.success).toBe(false);
  });
});

// ─────────────────────────────────────────────
// TaskFilterSchema
// ─────────────────────────────────────────────

describe("TaskFilterSchema", () => {
  describe("valid filters", () => {
    it("should accept filter by status", () => {
      const result = TaskFilterSchema.safeParse({ status: "pending" });
      expect(result.success).toBe(true);
    });

    it("should accept filter by priority", () => {
      const result = TaskFilterSchema.safeParse({ priority: "high" });
      expect(result.success).toBe(true);
    });

    it("should accept filter by assignee", () => {
      const result = TaskFilterSchema.safeParse({ assignee: "user-42" });
      expect(result.success).toBe(true);
    });

    it("should accept combined filters", () => {
      const result = TaskFilterSchema.safeParse({
        status: "in-progress",
        priority: "high",
        assignee: "user-42",
      });
      expect(result.success).toBe(true);
    });

    it("should accept an empty object (no filters)", () => {
      const result = TaskFilterSchema.safeParse({});
      expect(result.success).toBe(true);
    });
  });

  describe("sorting", () => {
    it.each(["dueDate", "priority", "createdAt"] as const)(
      'should accept sortBy "%s"',
      (sortBy) => {
        const result = TaskFilterSchema.safeParse({ sortBy });
        expect(result.success).toBe(true);
      },
    );

    it('should accept sortOrder "asc"', () => {
      const result = TaskFilterSchema.safeParse({
        sortBy: "createdAt",
        sortOrder: "asc",
      });
      expect(result.success).toBe(true);
    });

    it('should accept sortOrder "desc"', () => {
      const result = TaskFilterSchema.safeParse({
        sortBy: "createdAt",
        sortOrder: "desc",
      });
      expect(result.success).toBe(true);
    });

    it('should default sortOrder to "asc" when sortBy is provided', () => {
      const result = TaskFilterSchema.safeParse({ sortBy: "dueDate" });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.sortOrder).toBe("asc");
      }
    });

    it("should reject an invalid sortBy field", () => {
      const result = TaskFilterSchema.safeParse({ sortBy: "title" });
      expect(result.success).toBe(false);
    });

    it("should reject an invalid sortOrder", () => {
      const result = TaskFilterSchema.safeParse({
        sortBy: "createdAt",
        sortOrder: "random",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("invalid filters", () => {
    it("should reject an invalid status value", () => {
      const result = TaskFilterSchema.safeParse({ status: "archived" });
      expect(result.success).toBe(false);
    });

    it("should reject an invalid priority value", () => {
      const result = TaskFilterSchema.safeParse({ priority: "ultra" });
      expect(result.success).toBe(false);
    });
  });
});

// ─────────────────────────────────────────────
// TaskSchema (full entity)
// ─────────────────────────────────────────────

describe("TaskSchema", () => {
  const validTask: Task = {
    id: "550e8400-e29b-41d4-a716-446655440000",
    title: "Full entity test",
    description: "Testing the full task entity schema",
    status: "in-progress",
    priority: "medium",
    dueDate: "2026-12-31T00:00:00.000Z",
    assignee: "user-1",
    userId: "user-42",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-02T00:00:00.000Z",
  };

  it("should accept a fully valid task entity", () => {
    const result = TaskSchema.safeParse(validTask);
    expect(result.success).toBe(true);
  });

  it("should require an id field", () => {
    const { id, ...noId } = validTask;
    const result = TaskSchema.safeParse(noId);
    expect(result.success).toBe(false);
  });

  it("should require createdAt", () => {
    const { createdAt, ...noCreatedAt } = validTask;
    const result = TaskSchema.safeParse(noCreatedAt);
    expect(result.success).toBe(false);
  });

  it("should require updatedAt", () => {
    const { updatedAt, ...noUpdatedAt } = validTask;
    const result = TaskSchema.safeParse(noUpdatedAt);
    expect(result.success).toBe(false);
  });

  it("should accept a task with optional fields omitted", () => {
    const result = TaskSchema.safeParse({
      id: "550e8400-e29b-41d4-a716-446655440000",
      title: "Minimal task",
      status: "pending",
      priority: "low",
      userId: "user-42",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    });
    expect(result.success).toBe(true);
  });

  it("should enforce the same title constraints as CreateTaskSchema", () => {
    const result = TaskSchema.safeParse({ ...validTask, title: "ab" });
    expect(result.success).toBe(false);
  });
});

// ─────────────────────────────────────────────
// TypeScript type inference smoke tests
// ─────────────────────────────────────────────

describe("Type Inference", () => {
  it("CreateTaskInput should have the expected shape", () => {
    const input: CreateTaskInput = {
      title: "Type check",
    };
    // The object should be assignable — this is a compile-time check too.
    expect(input.title).toBe("Type check");
  });

  it("UpdateTaskInput should allow partial fields", () => {
    const input: UpdateTaskInput = {
      status: "completed",
    };
    expect(input.status).toBe("completed");
    expect(input.title).toBeUndefined();
  });

  it("TaskFilter should allow optional filter + sort fields", () => {
    const filter: TaskFilter = {
      status: "pending",
      sortBy: "dueDate",
      sortOrder: "desc",
    };
    expect(filter.status).toBe("pending");
  });

  it("Task should have id, createdAt, updatedAt", () => {
    const task: Task = {
      id: "test-id",
      title: "Test task",
      status: "pending",
      priority: "medium",
      userId: "user-42",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    };
    expect(task.id).toBe("test-id");
    expect(task.createdAt).toBeDefined();
    expect(task.updatedAt).toBeDefined();
  });
});
