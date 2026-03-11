import { z } from "zod";

// ─────────────────────────────────────────────
// UserSchema (full entity, as returned from DB)
// ─────────────────────────────────────────────

export const UserSchema = z.object({
  id: z.string().cuid().or(z.string().uuid()),
  email: z.string().email("Invalid email address"),
  name: z.string().nullable().optional(),
  password: z.string().min(6, "Password must be at least 6 characters"),
  createdAt: z.string().datetime().or(z.date()),
  updatedAt: z.string().datetime().or(z.date()),
});

export type User = z.infer<typeof UserSchema>;

// ─────────────────────────────────────────────
// CreateUserSchema
// ─────────────────────────────────────────────

export const CreateUserSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  name: z.string().optional(),
});

export type CreateUserInput = z.input<typeof CreateUserSchema>;
