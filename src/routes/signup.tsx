import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { AuthPage } from "~/components/auth/AuthPage";
import { Input } from "~/components/ui";
import { authClient } from "~/lib/auth-client";
import { getCurrentUser } from "~/server/auth.functions";

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Create an account | Formion" }] }),
  beforeLoad: async () => {
    if (await getCurrentUser()) throw redirect({ to: "/dashboard" });
  },
  component: SignupPage,
});

function SignupPage() {
  return (
    <AuthPage
      title="Create your account"
      submitLabel="Create account"
      onSubmit={({ name, email, password }) =>
        authClient.signUp.email({ name, email, password })
      }
      footer={
        <>
          Already have an account? <Link to="/login">Log in</Link>
        </>
      }
    >
      <Input label="Name" name="name" autoComplete="name" required />
      <Input
        label="Email"
        name="email"
        type="email"
        autoComplete="username"
        required
      />
      {/* 8 to 128 characters are also the limits of Better Auth on the server */}
      <Input
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        hint="At least 8 characters"
        minLength={8}
        maxLength={128}
        required
      />
    </AuthPage>
  );
}
