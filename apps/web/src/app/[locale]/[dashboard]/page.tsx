import { getTaskStatistics } from "@/lib/api/tasks";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'Dashboard' });
  return {
    title: `${t('title')} | Taskboard`,
    description: t('description'),
  };
}

export default async function DashboardPage() {
  const t = await getTranslations("Dashboard");
  const stats = await getTaskStatistics();

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold md:text-4xl">{t("overview")}</h1>
        <p className="text-sm text-muted-foreground md:text-base">
          {t("description")}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-border/70 bg-card/90 p-6 shadow-sm">
          <h2 className="text-lg font-semibold md:text-xl">{t("byStatus")}</h2>
          <dl className="mt-4 space-y-3">
            {Object.entries(stats.byStatus || {}).map(([status, count]) => (
              <div
                key={status}
                className="flex items-center justify-between rounded-lg border border-border/60 bg-background/60 px-3 py-2"
              >
                <dt className="text-sm font-medium capitalize text-muted-foreground">
                  {status}
                </dt>
                <dd className="text-xl font-semibold">{count as number}</dd>
              </div>
            ))}
            {Object.keys(stats.byStatus || {}).length === 0 && (
              <div className="rounded-lg border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">
                {t("noTasks")}
              </div>
            )}
          </dl>
        </section>

        <section className="rounded-2xl border border-border/70 bg-card/90 p-6 shadow-sm">
          <h2 className="text-lg font-semibold md:text-xl">{t("byPriority")}</h2>
          <dl className="mt-4 space-y-3">
            {Object.entries(stats.byPriority || {}).map(([priority, count]) => (
              <div
                key={priority}
                className="flex items-center justify-between rounded-lg border border-border/60 bg-background/60 px-3 py-2"
              >
                <dt className="text-sm font-medium capitalize text-muted-foreground">
                  {priority}
                </dt>
                <dd className="text-xl font-semibold">{count as number}</dd>
              </div>
            ))}
            {Object.keys(stats.byPriority || {}).length === 0 && (
              <div className="rounded-lg border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">
                {t("noTasks")}
              </div>
            )}
          </dl>
        </section>
      </div>
    </div>
  );
}
