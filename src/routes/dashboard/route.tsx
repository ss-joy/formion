import {
  createFileRoute,
  Link,
  Outlet,
  redirect,
  useRouter,
} from "@tanstack/react-router";
import { FiLogOut } from "react-icons/fi";
import { toast, Toaster } from "sonner";
import styles from "~/components/dashboard/DashboardLayout.module.css";
import { Logo } from "~/components/ui";
import { authClient } from "~/lib/auth-client";
import { getCurrentUser } from "~/server/auth.functions";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Your forms | Formion" }] }),
  beforeLoad: async () => {
    const user = await getCurrentUser();
    if (!user) throw redirect({ to: "/login" });
    return { user };
  },
  component: DashboardLayout,
});

function DashboardLayout() {
  const router = useRouter();
  const { user } = Route.useRouteContext();

  async function handleLogout() {
    const { error } = await authClient.signOut();
    if (error) {
      toast.error("You could not be logged out. Please try again.");
      return;
    }
    await router.navigate({ to: "/login" });
    router.clearCache();
  }

  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <Link to="/dashboard" aria-label="Your forms">
          <Logo />
        </Link>
        <span className={styles.user} title={user.email}>
          {user.name}
        </span>
        <button type="button" className={styles.logout} onClick={handleLogout}>
          <FiLogOut aria-hidden /> Log out
        </button>
      </header>
      <main className={styles.content}>
        <Outlet />
      </main>
      <Toaster position="top-center" />
    </div>
  );
}
