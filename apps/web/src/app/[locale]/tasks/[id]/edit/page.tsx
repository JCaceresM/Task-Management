import { ApiError } from "@/lib/api";
import { getTaskById } from "@/lib/api/tasks";
import { TaskForm } from "@/components/tasks/task-form";
import type { Metadata } from "next";
import { Link } from "@/i18n/routing";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'Tasks' });
  return {
    title: `${t('editTaskPageTitle')} | Taskboard`,
    description: t('editTaskPageDescription'),
  };
}

export default async function EditTaskPage({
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

  return (
    <div className="mx-auto mt-2 max-w-3xl space-y-6">
      <Link
        href={`/tasks/${id}`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
      >
        {t("backToTaskDetail")}
      </Link>

      <div className="space-y-2">
        <h1 className="text-3xl font-semibold md:text-4xl">{t("editTaskPageTitle")}</h1>
        <p className="text-sm text-muted-foreground md:text-base">
          {t("editTaskPageDescription")}
        </p>
      </div>

      <TaskForm mode="edit" taskId={id} initialTask={task} />
    </div>
  );
}
