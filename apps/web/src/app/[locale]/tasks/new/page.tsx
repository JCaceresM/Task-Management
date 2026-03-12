import { TaskForm } from "@/components/tasks/task-form";
import type { Metadata } from "next";
import { Link } from "@/i18n/routing";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'Tasks' });
  return {
    title: `${t('createTaskPageTitle')} | Taskboard`,
    description: t('createTaskPageDescription'),
  };
}

export default async function NewTaskPage() {
  const t = await getTranslations("Tasks");
  return (
    <div className="mx-auto mt-2 max-w-3xl space-y-6">
      <Link
        href="/tasks"
        className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
      >
        {t("backToTasks")}
      </Link>

      <div className="space-y-2">
        <h1 className="text-3xl font-semibold md:text-4xl">{t("createTaskPageTitle")}</h1>
        <p className="text-sm text-muted-foreground md:text-base">
          {t("createTaskPageDescription")}
        </p>
      </div>

      <TaskForm mode="create" />
    </div>
  );
}
