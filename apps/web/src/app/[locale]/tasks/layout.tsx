import { getSession } from "@/lib/api/auth";
import { AppNavbar } from "@/components/navigation/app-navbar";
import { redirect } from "next/navigation";

export default async function TasksLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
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
