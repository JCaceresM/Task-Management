"use server";

import { revalidatePath } from "next/cache";
import { CreateTaskInput, UpdateTaskInput } from "@tasks/shared";
import * as api from "@/lib/api/tasks";

export async function createTaskAction(payload: CreateTaskInput) {
  try {
    const task = await api.createTask(payload);
    revalidatePath("/tasks");
    revalidatePath("/dashboard");
    return { success: true, data: task };
  } catch (err) {
    return { success: false, error: "Failed to create task" };
  }
}

export async function updateTaskAction(id: string, payload: UpdateTaskInput) {
  try {
    const task = await api.updateTask(id, payload);
    revalidatePath("/tasks");
    revalidatePath("/dashboard");
    revalidatePath(`/tasks/${id}`);
    return { success: true, data: task };
  } catch (err) {
    return { success: false, error: "Failed to update task" };
  }
}

export async function deleteTaskAction(id: string) {
  try {
    await api.deleteTask(id);
    revalidatePath("/tasks");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err) {
    return { success: false, error: "Failed to delete task" };
  }
}
