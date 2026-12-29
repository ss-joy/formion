import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";
import styles from "~/components/admin/Login.module.css";
import { Button, Input, Logo } from "~/components/admin/ui";
import { getCurrentUser, login } from "~/server/auth.functions";
import adminCss from "~/styles/admin.css?url";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [{ title: "Login | Formion" }],
    links: [{ rel: "stylesheet", href: adminCss }],
  }),
  beforeLoad: async () => {
    if (await getCurrentUser()) throw redirect({ to: "/admin" });
  },
  component: LoginPage,
});

function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setIsPending(true);
    try {
      const result = await login({
        data: {
          email: String(form.get("email")),
          password: String(form.get("password")),
        },
      });
      setError(result.error);
      if (!result.error) await router.navigate({ to: "/admin" });
    } catch (error) {
      console.error(error);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <main className={styles.card}>
      <div className={styles.brand}>
        <Logo />
      </div>
      {/* POST keeps the password out of the URL if JavaScript has not loaded yet */}
      <form method="post" className={styles.form} onSubmit={handleSubmit}>
        <header>
          <h1>Login</h1>
          <p>Please enter email and password to login</p>
        </header>
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="username"
          placeholder="Email"
          required
        />
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Password"
          required
        />
        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}
        <Button type="submit" disabled={isPending}>
          Login
        </Button>
      </form>
    </main>
  );
}
