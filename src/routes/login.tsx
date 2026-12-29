import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { AuthPage } from "~/components/auth/AuthPage";
import { Input } from "~/components/ui";
import { authClient } from "~/lib/auth-client";
import { getCurrentUser } from "~/server/auth.functions";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Log in | Formion" }] }),
  beforeLoad: async () => {
    if (await getCurrentUser()) throw redirect({ to: "/dashboard" });
  },
  component: LoginPage,
});

function LoginPage() {
  return (
    <AuthPage
      title="Log in"
      submitLabel="Log in"
      onSubmit={({ email, password }) =>
        authClient.signIn.email({ email, password })
      }
      footer={
        <>
          <Link to="/forgot-password">Forgot your password?</Link>
          <br />
          New to Formion? <Link to="/signup">Create an account</Link>
        </>
      }
    >
      <Input
        label="Email"
        name="email"
        type="email"
        autoComplete="username"
        required
      />
      <Input
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
      />
    </AuthPage>
  );
}
