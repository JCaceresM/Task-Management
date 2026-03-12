import { getSession } from "@/lib/api/auth";
import { AppNavbar } from "@/components/navigation/app-navbar";
import { notFound, redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ dashboard: string }>;
}) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const { dashboard } = await params;
  if (dashboard !== "dashboard") {
    notFound();
  }

  return (
    <div className="min-h-screen">
      <AppNavbar user={session.user} />
      <main className="mx-auto w-full max-w-6xl px-4 py-8 md:px-6 md:py-10">
        {children}
      </main>
    </div>
  );
}
