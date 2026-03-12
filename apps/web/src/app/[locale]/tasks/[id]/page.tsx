import { getTaskById } from "@/lib/api/tasks";
import { ApiError } from "@/lib/api";
import { Link } from "@/i18n/routing";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { DeleteTaskConfirmButton } from "@/components/tasks/delete-task-confirm-button";

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'Tasks' });
  return {
    title: `${t('detailTitle')} | Taskboard`,
    description: t('detailDescription'),
  };
}

function formatLabel(value: string): string {
  return value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default async function TaskDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const t = await getTranslations("Tasks");
  const { id } = await params;
  let task: Awaited<ReturnType<typeof getTaskById>> | null = null;

  try {
    task = await getTaskById(id);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      task = null;
    } else {
      throw error;
    }
  }

  if (!task) {
    notFound();
  }

  const dueDate = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString()
    : t("na");
  const updatedAt = new Date(task.updatedAt).toLocaleString();
  const createdAt = new Date(task.createdAt).toLocaleString();

  return (
    <div className="mx-auto mt-2 max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/tasks"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
        >
          {t("backToTasks")}
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href={`/tasks/${task.id}/edit`}
            className="inline-flex h-9 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-semibold transition hover:bg-accent"
          >
            {t("editTask")}
          </Link>
          <DeleteTaskConfirmButton
            taskId={task.id}
            taskTitle={task.title}
            redirectTo="/tasks"
            triggerLabel={t("deleteTask")}
            triggerVariant="destructive"
            triggerSize="lg"
          />
        </div>
      </div>

      <article className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
        <div className="border-b border-border/70 bg-gradient-to-r from-primary/10 via-transparent to-background px-6 py-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                {t("detailTitle")}
              </p>
              <h1 className="text-2xl font-semibold leading-tight md:text-3xl">
                {task.title}
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="rounded-full bg-secondary px-2 py-1 text-secondary-foreground">
                {formatLabel(task.status)}
              </span>
              <span className="rounded-full bg-secondary px-2 py-1 text-secondary-foreground">
                {formatLabel(task.priority)}
              </span>
            </div>
          </div>
        </div>

        <div className="grid gap-4 p-6 md:grid-cols-3">
          <section className="rounded-xl border border-border/70 bg-background/60 p-4 md:col-span-2">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              {t("descriptionLabel")}
            </h3>
            <p className="mt-2 text-sm leading-6 md:text-base">
              {task.description || t("noDescription")}
            </p>
          </section>

          <section className="rounded-xl border border-border/70 bg-background/60 p-4">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              {t("summary")}
            </h3>
            <dl className="mt-3 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted-foreground">{t("assignee")}</dt>
                <dd className="font-medium">{task.assignee || t("unassigned")}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted-foreground">{t("dueDate")}</dt>
                <dd className="font-medium">{dueDate}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted-foreground">{t("created")}</dt>
                <dd className="text-right font-medium">{createdAt}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted-foreground">{t("tableUpdated")}</dt>
                <dd className="text-right font-medium">{updatedAt}</dd>
              </div>
            </dl>
          </section>
        </div>

       
      </article>
    </div>
  );
}
