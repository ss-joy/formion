import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Logo } from "~/components/ui";
import styles from "./AuthPage.module.css";

type AuthLayoutProps = { title: string; footer: ReactNode; children: ReactNode };

/** The look of every page about logging in: a drawing next to a title and content. */
export function AuthLayout({ title, footer, children }: AuthLayoutProps) {
  return (
    <div className={styles.page}>
      <aside className={styles.side}>
        <Link to="/" aria-label="Formion home">
          <Logo />
        </Link>
        <div className={styles.sheets} aria-hidden>
          <div className={styles.pink} />
          <div className={styles.white}>
            <i />
            <b />
            <i />
            <b />
            <i />
            <b />
            <em />
          </div>
        </div>
      </aside>
      <main className={styles.main}>
        <div className={`${styles.stack} ${styles.column}`}>
          <h1>{title}</h1>
          {children}
          <p className={styles.footer}>{footer}</p>
        </div>
      </main>
    </div>
  );
}
