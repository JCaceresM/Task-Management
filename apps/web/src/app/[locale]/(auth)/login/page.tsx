import { LoginForm } from "@/components/auth/login-form";
import { Link } from "@/i18n/routing";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }) {
  const t = await getTranslations({ locale, namespace: 'Auth' });
  return {
    title: `Login | ${t('title', { fallback: 'Task Management System' })}`, // Will add fallback later
    description: t('loginDescription'),
  };
}

export default async function LoginPage() {
  const t = await getTranslations("Auth");
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12 md:px-6">
      <section className="w-full max-w-[28rem] space-y-6">
        <div className="space-y-3 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-primary">
            Taskboard
          </p>
          <h1 className="text-3xl font-semibold md:text-4xl">
            {t("loginPageTitle")}
          </h1>
          <p className="text-sm text-muted-foreground md:text-base">
            {t("loginPageDescription")}
          </p>
        </div>

        <LoginForm />

        <p className="text-center text-sm text-muted-foreground">
          {t("loginPageNoAccount")}{" "}
          <Link href="/register" className="font-semibold text-primary hover:underline">
            {t("loginPageCreateOne")}
          </Link>
        </p>
      </section>
    </div>
  );
}
