import {
  createFileRoute,
  Link,
  Outlet,
  redirect,
  useRouter,
} from "@tanstack/react-router";
import { useState } from "react";
import { FaFileWaveform } from "react-icons/fa6";
import { FiLogOut } from "react-icons/fi";
import { HiOutlineMenuAlt1 } from "react-icons/hi";
import { IoIosClose } from "react-icons/io";
import { Toaster } from "sonner";
import styles from "~/components/admin/AdminLayout.module.css";
import { Button, Logo } from "~/components/admin/ui";
import { getCurrentUser, logout } from "~/server/auth.functions";
import adminCss from "~/styles/admin.css?url";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: "Admin | Formion" }],
    links: [{ rel: "stylesheet", href: adminCss }],
  }),
  beforeLoad: async () => {
    if (!(await getCurrentUser())) throw redirect({ to: "/login" });
  },
  component: AdminLayout,
});

function AdminLayout() {
  const router = useRouter();
  // Only matters on small screens, where the sidebar is hidden by default
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const closeMenu = () => setIsMenuOpen(false);

  async function handleLogout() {
    await logout();
    await router.navigate({ to: "/login" });
    router.clearCache();
  }

  return (
    <>
      <aside className={styles.sidebar} data-open={isMenuOpen}>
        <button
          type="button"
          className={styles.menuButton}
          aria-label="Close menu"
          onClick={closeMenu}
        >
          <IoIosClose />
        </button>
        <Link to="/admin" className={styles.logo} onClick={closeMenu}>
          <Logo />
        </Link>
        <nav>
          <Link to="/admin" className={styles.link} onClick={closeMenu}>
            <FaFileWaveform />
            Forms
          </Link>
        </nav>
      </aside>

      <header className={styles.topbar}>
        <button
          type="button"
          className={styles.menuButton}
          aria-label="Open menu"
          onClick={() => setIsMenuOpen(true)}
        >
          <HiOutlineMenuAlt1 />
        </button>
        <div className={styles.logout}>
          <Button icon={FiLogOut} onClick={handleLogout}>
            Logout
          </Button>
        </div>
      </header>

      <main className={styles.content}>
        <Outlet />
      </main>
      <Toaster />
    </>
  );
}
