import { useRouter } from "@tanstack/react-router";
import { type FormEvent, type ReactNode, useState } from "react";
import { Button } from "~/components/ui";
import { AuthLayout } from "./AuthLayout";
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
  if (error.code === "INVALID_TOKEN") {
    return "This link has expired or was already used. Ask for a new one.";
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
  /** Shown instead of the form when it worked. Without it, the dashboard opens. */
  done?: ReactNode;
  footer: ReactNode;
  /** The inputs. */
  children: ReactNode;
};

/** The page of the login, sign up and password forms. */
export function AuthPage(props: AuthPageProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [isDone, setIsDone] = useState(false);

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
      else if (props.done) setIsDone(true);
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
    <AuthLayout title={props.title} footer={props.footer}>
      {isDone ? (
        <p role="status">{props.done}</p>
      ) : (
        // POST keeps the password out of the URL if JavaScript has not loaded yet
        <form method="post" className={styles.stack} onSubmit={handleSubmit}>
          {props.children}
          {error && (
            <p role="alert" className={styles.error}>
              {error}
            </p>
          )}
          <Button type="submit" disabled={isPending}>
            {props.submitLabel}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
