import { Link, useRouter } from "@tanstack/react-router";
import { type FormEvent, type ReactNode, useState } from "react";
import { Button, Logo } from "~/components/ui";
import styles from "./AuthPage.module.css";

type Values = { name: string; email: string; password: string };
type AuthError = { status: number; code?: string; message?: string };

function describe(error: AuthError) {
  if (error.status === 429) {
    return "Too many attempts. Please wait a moment and try again.";
  }
  if (error.code === "INVALID_EMAIL_OR_PASSWORD") {
    return "Email or password is incorrect.";
  }
  if (error.code?.startsWith("USER_ALREADY_EXISTS")) {
    return "There is already an account with this email. Log in instead.";
  }
  return error.message || "Something went wrong. Please try again.";
}

type AuthPageProps = {
  title: string;
  submitLabel: string;
  onSubmit: (values: Values) => Promise<{ error: AuthError | null }>;
  footer: ReactNode;
  /** The inputs. */
  children: ReactNode;
};

/** The shared page around the login and the sign up form. */
export function AuthPage(props: AuthPageProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const read = (name: string) => String(form.get(name) ?? "");
    setError(null);
    setIsPending(true);
    try {
      const result = await props.onSubmit({
        name: read("name").trim(),
        email: read("email").trim(),
        password: read("password"),
      });
      if (result.error) setError(describe(result.error));
      else {
        // Forget pages that were loaded while logged out
        router.clearCache();
        await router.navigate({ to: "/dashboard" });
      }
    } catch (error) {
      console.error(error);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsPending(false);
    }
  }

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
        {/* POST keeps the password out of the URL if JavaScript has not loaded yet */}
        <form method="post" className={styles.form} onSubmit={handleSubmit}>
          <h1>{props.title}</h1>
          {props.children}
          {error && (
            <p role="alert" className={styles.error}>
              {error}
            </p>
          )}
          <Button type="submit" disabled={isPending}>
            {props.submitLabel}
          </Button>
          <p className={styles.footer}>{props.footer}</p>
        </form>
      </main>
    </div>
  );
}
