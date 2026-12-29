import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthPage } from "~/components/auth/AuthPage";
import { Input } from "~/components/ui";
import { authClient } from "~/lib/auth-client";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: [{ title: "Forgot your password? | Formion" }] }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  return (
    <AuthPage
      title="Forgot your password?"
      submitLabel="Email me a link"
      onSubmit={({ email }) =>
        authClient.requestPasswordReset({ email, redirectTo: "/reset-password" })
      }
      done="If there is an account with this email, a link to choose a new password is on its way. It works for one hour. Check your spam folder if you don’t see it."
      footer={<Link to="/login">Back to log in</Link>}
    >
      <Input
        label="Email"
        name="email"
        type="email"
        autoComplete="username"
        required
      />
    </AuthPage>
  );
}
