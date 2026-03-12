"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  CreateTaskSchema,
  CreateTaskInput,
  Task,
  UpdateTaskInput,
} from "@tasks/shared";
import { useRouter } from "@/i18n/routing";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { createTaskAction, updateTaskAction } from "@/app/[locale]/tasks/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

type TaskFormProps =
  | {
      mode: "create";
      initialTask?: never;
      taskId?: never;
    }
  | {
      mode: "edit";
      initialTask: Task;
      taskId: string;
    };

type ActionResult = {
  success: boolean;
  data?: { id?: string };
  error?: string;
};

function toDateTimeLocal(value?: string): string {
  if (!value) return "";
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const withOffset = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return withOffset.toISOString().slice(0, 16);
}

function normalizePayload(
  values: CreateTaskInput,
): CreateTaskInput | UpdateTaskInput {
  const payload: CreateTaskInput | UpdateTaskInput = {
    title: values.title.trim(),
    description: values.description?.trim() || undefined,
    status: values.status,
    priority: values.priority,
    dueDate: values.dueDate ? new Date(values.dueDate).toISOString() : undefined,
    assignee: values.assignee?.trim() || undefined,
  };

  return payload;
}

export function TaskForm(props: TaskFormProps) {
  const router = useRouter();
  const t = useTranslations("Tasks");
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  const isEditMode = props.mode === "edit";
  const defaultValues: CreateTaskInput = {
    title: isEditMode ? props.initialTask.title : "",
    description: isEditMode ? props.initialTask.description ?? "" : "",
    status: isEditMode ? props.initialTask.status : "pending",
    priority: isEditMode ? props.initialTask.priority : "medium",
    dueDate: isEditMode ? props.initialTask.dueDate ?? undefined : undefined,
    assignee: isEditMode ? props.initialTask.assignee ?? "" : "",
  };

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateTaskInput>({
    resolver: zodResolver(CreateTaskSchema),
    defaultValues,
  });

  const status = watch("status");
  const priority = watch("priority");
  const dueDate = watch("dueDate");

  const onSubmit = async (values: CreateTaskInput) => {
    setError(null);
    setIsPending(true);

    try {
      const payload = normalizePayload(values);
      let result: ActionResult;

      if (props.mode === "create") {
        result = (await createTaskAction(payload as CreateTaskInput)) as ActionResult;
      } else {
        result = (await updateTaskAction(
          props.taskId,
          payload as UpdateTaskInput,
        )) as ActionResult;
      }

      if (!result.success) {
        setError(result.error ?? t("failedToSave"));
        return;
      }

      const targetId = result.data?.id ?? (props.mode === "edit" ? props.taskId : undefined);
      if (!targetId) {
        setError(t("couldNotResolve"));
        return;
      }

      router.push(`/tasks/${targetId}`);
      router.refresh();
    } catch (submitError) {
      // Intentionally not pulling this from "Auth" namespace since it may vary; but using Common Error namespace if available
      setError("An unexpected error occurred.");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Card className="border-border/70  shadows-sm">
      <CardHeader>
        <CardTitle>{isEditMode ? t("editTask") : t("createTaskForm")}</CardTitle>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-5">
          {error ? (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </div>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="title">{t("titleLabel")}</Label>
            <Input id="title" placeholder={t("titlePlaceholder")} {...register("title")} />
            {errors.title ? (
              <p className="text-sm text-destructive">{errors.title.message}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">{t("descriptionLabel")}</Label>
            <Textarea
              id="description"
              placeholder={t("descriptionPlaceholder")}
              {...register("description")}
            />
            {errors.description ? (
              <p className="text-sm text-destructive">{errors.description.message}</p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="status-trigger">{t("status")}</Label>
              <Select
                value={status}
                onValueChange={(value) =>
                  setValue("status", value as CreateTaskInput["status"], { shouldValidate: true })
                }
              >
                <SelectTrigger id="status-trigger" className="w-full">
                  <SelectValue placeholder={t("selectStatus")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">{t("pending")}</SelectItem>
                  <SelectItem value="in-progress">{t("inProgress")}</SelectItem>
                  <SelectItem value="completed">{t("completed")}</SelectItem>
                </SelectContent>
              </Select>
              {errors.status ? (
                <p className="text-sm text-destructive">{errors.status.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority-trigger">{t("priority")}</Label>
              <Select
                value={priority}
                onValueChange={(value) =>
                  setValue("priority", value as CreateTaskInput["priority"], { shouldValidate: true })
                }
              >
                <SelectTrigger id="priority-trigger" className="w-full">
                  <SelectValue placeholder={t("selectPriority")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">{t("low")}</SelectItem>
                  <SelectItem value="medium">{t("medium")}</SelectItem>
                  <SelectItem value="high">{t("high")}</SelectItem>
                </SelectContent>
              </Select>
              {errors.priority ? (
                <p className="text-sm text-destructive">{errors.priority.message}</p>
              ) : null}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 pb-3">
            <div className="space-y-2">
              <Label htmlFor="dueDate">{t("dueDate")}</Label>
              <Input
                id="dueDate"
                type="datetime-local"
                value={dueDate ? toDateTimeLocal(dueDate) : ""}
                onChange={(event) => {
                  const value = event.target.value;

                  if (!value) {
                    setValue("dueDate", undefined, { shouldValidate: true });
                    return;
                  }

                  const parsed = new Date(value);
                  setValue(
                    "dueDate",
                    Number.isNaN(parsed.getTime())
                      ? undefined
                      : parsed.toISOString(),
                    { shouldValidate: true },
                  );
                }}
              />
              {errors.dueDate ? (
                <p className="text-sm text-destructive">{errors.dueDate.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="assignee">{t("assignee")}</Label>
              <Input id="assignee" placeholder={t("assigneePlaceholder")} {...register("assignee")} />
              {errors.assignee ? (
                <p className="text-sm text-destructive">{errors.assignee.message}</p>
              ) : null}
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex items-end justify-end gap-2 bg-transparent">
       
          <Button type="submit" disabled={isPending}>
            {isPending
              ? isEditMode
                ? t("saving")
                : t("creating")
              : isEditMode
                ? t("saveChanges")
                : t("createTaskForm")}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
