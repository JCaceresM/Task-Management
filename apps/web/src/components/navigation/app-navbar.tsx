"use client";

import { Link } from "@/i18n/routing";
import { usePathname, useRouter } from "@/i18n/routing";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import type { AuthResponse } from "@tasks/shared";
import { logoutAction } from "@/app/[locale]/(auth)/actions";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { LanguageSwitcher } from "./language-switcher";
type User = AuthResponse["user"];

type AppNavbarProps = {
  user: User;
};

function navIsActive(pathname: string, href: string): boolean {
  if (href === "/dashboard") {
    return pathname === "/dashboard";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppNavbar({ user }: AppNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("Navigation");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const displayName = user.name?.trim() || user.email;

  const links = [
    { href: "/dashboard", label: t("dashboard") },
    { href: "/tasks", label: t("tasks") },
  ];

  const handleLogout = () => {
    setError(null);
    startTransition(async () => {
      const result = await logoutAction();

      if (!result.success) {
        setError(result.error ?? t("logoutFailed"));
        return;
      }

      router.replace("/login");
      router.refresh();
    });
  };

  return (
    <header className="border-b border-border/70 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="text-base font-semibold tracking-tight">
            Taskboard
          </Link>
          <nav className="flex items-center gap-1">
            {links.map((link) => {
              const active = navIsActive(pathname, link.href);
              return (
                <Button
                  key={link.href}
                  asChild
                  size="sm"
                  variant={active ? "secondary" : "ghost"}
                  className={cn("px-3", !active && "text-muted-foreground")}
                >
                  <Link href={link.href}>{link.label}</Link>
                </Button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {error ? (
            <span className="text-xs font-medium text-destructive">{error}</span>
          ) : null}
          <LanguageSwitcher />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="max-w-[14rem] truncate">
                {displayName}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="truncate text-sm font-medium">
                {displayName}
              </DropdownMenuLabel>
              <DropdownMenuLabel className="truncate text-xs font-normal text-muted-foreground">
                {user.email}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                disabled={isPending}
                onSelect={(event) => {
                  event.preventDefault();
                  handleLogout();
                }}
                className="text-destructive focus:text-destructive"
              >
                {isPending ? t("logoutPending") : t("logout")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
