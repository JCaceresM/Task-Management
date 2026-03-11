import Image from "next/image";
import { Link } from "@/i18n/routing";
import { Button } from "../ui/button";
import { useTranslations } from "next-intl";

export const NotFoundPage = () => {
  const t = useTranslations("NotFound");
  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-5xl items-center justify-center px-4 py-10">
      <div className="grid items-center gap-8 md:grid-cols-[1.1fr_1fr]">
        <div className="space-y-4">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-primary">
            Error 404
          </p>
          <h2 className="text-4xl font-semibold md:text-5xl">{t("title")}</h2>
          <p className="max-w-md text-sm text-muted-foreground md:text-base">
            {t("description")}
          </p>
          <Link href="/dashboard">
            <Button variant="default" className="font-semibold">
              {t("button")}
            </Button>
          </Link>
        </div>
        <div className="mx-auto max-w-xs md:max-w-sm">
          <Image
            src="/imgs/starman_750x750.png"
            alt={t("imageAlt")}
            width={500}
            height={500}
            priority
            className="h-auto w-full"
          />
        </div>
      </div>
    </div>
  );
};
