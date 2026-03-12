import { getTasks } from "@/lib/api/tasks";
import { Link } from "@/i18n/routing";
import { Task, TaskFilter } from "@tasks/shared";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { DeleteTaskConfirmButton } from "@/components/tasks/delete-task-confirm-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'Tasks' });
  return {
    title: `${t('title')} | Taskboard`,
    description: t('description'),
  };
}

const STATUS_OPTIONS = ["pending", "in-progress", "completed"] as const;
const PRIORITY_OPTIONS = ["low", "medium", "high"] as const;
const SORT_BY_OPTIONS = ["dueDate", "priority", "createdAt"] as const;
const SORT_ORDER_OPTIONS = ["asc", "desc"] as const;

type SearchParams = Record<string, string | string[] | undefined>;

function getSingleParam(params: SearchParams, key: string): string | undefined {
  const value = params[key];
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value[0];
  return undefined;
}

function isOneOf<T extends string>(
  value: string | undefined,
  options: readonly T[],
): value is T {
  return Boolean(value && options.includes(value as T));
}

function formatLabel(value: string): string {
  return value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const t = await getTranslations("Tasks");
  
  const unresolvedParams = await searchParams;
  const status = getSingleParam(unresolvedParams, "status");
  const priority = getSingleParam(unresolvedParams, "priority");
  const assignee = getSingleParam(unresolvedParams, "assignee");
  const sortBy = getSingleParam(unresolvedParams, "sortBy");
  const sortOrder = getSingleParam(unresolvedParams, "sortOrder");

  const filters: TaskFilter = {
    sortOrder: isOneOf(sortOrder, SORT_ORDER_OPTIONS) ? sortOrder : "desc",
  };

  if (isOneOf(status, STATUS_OPTIONS)) {
    filters.status = status;
  }

  if (isOneOf(priority, PRIORITY_OPTIONS)) {
    filters.priority = priority;
  }

  if (isOneOf(sortBy, SORT_BY_OPTIONS)) {
    filters.sortBy = sortBy;
  }

  if (assignee?.trim()) {
    filters.assignee = assignee.trim();
  }

  const tasks = await getTasks(filters);
  const hasActiveFilters = Boolean(
    filters.status ||
      filters.priority ||
      filters.assignee ||
      filters.sortBy ||
      filters.sortOrder === "asc",
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold md:text-4xl">{t("title")}</h1>
          <p className="text-sm text-muted-foreground md:text-base">
            {t("description")}
          </p>
        </div>
        <Link
          href="/tasks/new"
          className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
        >
          {t("createTask")}
        </Link>
      </div>

      <section className="rounded-2xl border border-border/70 bg-card/90 p-5 shadow-sm md:p-6">
        <form method="GET" className="mb-5 rounded-xl border border-border/70 bg-background/60 p-4">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <div className="space-y-1.5">
              <label htmlFor="status" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {t("status")}
              </label>
              <select
                id="status"
                name="status"
                defaultValue={filters.status ?? ""}
                className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="">{t("all")}</option>
                {STATUS_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {formatLabel(option)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="priority" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {t("priority")}
              </label>
              <select
                id="priority"
                name="priority"
                defaultValue={filters.priority ?? ""}
                className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="">{t("all")}</option>
                {PRIORITY_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {formatLabel(option)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="assignee" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {t("assignee")}
              </label>
              <Input
                id="assignee"
                name="assignee"
                placeholder={t("assigneePlaceholder")}
                defaultValue={filters.assignee ?? ""}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="sortBy" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {t("sortBy")}
              </label>
              <select
                id="sortBy"
                name="sortBy"
                defaultValue={filters.sortBy ?? ""}
                className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="">{t("none")}</option>
                {SORT_BY_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {formatLabel(option)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="sortOrder" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {t("sortOrder")}
              </label>
              <select
                id="sortOrder"
                name="sortOrder"
                defaultValue={filters.sortOrder}
                className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {SORT_ORDER_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {formatLabel(option)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <Button type="submit">{t("apply")}</Button>
            <Button variant="outline" asChild>
              <Link href="/tasks">{t("reset")}</Link>
            </Button>
          </div>
        </form>

        {tasks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border px-4 py-10 text-center text-muted-foreground">
            {hasActiveFilters
              ? t("noTasksMatch")
              : t("noTasksFound")}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border/70">
            <table className="min-w-full border-collapse text-sm">
              <thead>
                <tr className="bg-muted/50 text-left">
                  <th className="px-4 py-3 font-semibold">{t("tableTitle")}</th>
                  <th className="px-4 py-3 font-semibold">{t("tableStatus")}</th>
                  <th className="px-4 py-3 font-semibold">{t("tablePriority")}</th>
                  <th className="px-4 py-3 font-semibold">{t("tableAssignee")}</th>
                  <th className="px-4 py-3 font-semibold">{t("tableDueDate")}</th>
                  <th className="px-4 py-3 font-semibold">{t("tableUpdated")}</th>
                  <th className="px-4 py-3 font-semibold">{t("tableActions")}</th>
                </tr>
              </thead>
              <tbody className="[&>tr:nth-child(even)]:bg-background/60">
                {tasks.map((task: Task) => (
                  <tr key={task.id} className="border-t border-border/70 align-top">
                    <td className="px-4 py-3">
                      <Link
                        href={`/tasks/${task.id}`}
                        className="font-semibold hover:text-primary"
                      >
                        {task.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-secondary px-2 py-1 text-xs font-semibold text-secondary-foreground">
                        {formatLabel(task.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-secondary px-2 py-1 text-xs font-semibold text-secondary-foreground">
                        {formatLabel(task.priority)}
                      </span>
                    </td>
                    <td className="px-4 py-3">{task.assignee || t("unassigned")}</td>
                    <td className="px-4 py-3">
                      {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : t("na")}
                    </td>
                    <td className="px-4 py-3">
                      {new Date(task.updatedAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex  items-center gap-3 text-xs font-semibold">
                        <Link href={`/tasks/${task.id}`} className="text-primary hover:underline">
                          {t("view")}
                        </Link>
                        <Link
                          href={`/tasks/${task.id}/edit`}
                          className="text-primary hover:underline"
                        >
                          {t("edit")}
                        </Link>
                        <DeleteTaskConfirmButton
                          taskId={task.id}
                          taskTitle={task.title}
                          triggerLabel={t("delete")}
                          triggerVariant="link"
                          triggerSize="sm"
                          className="h-auto cursor-pointer p-0 text-destructive hover:text-destructive/90"
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
