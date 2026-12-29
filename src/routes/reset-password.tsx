import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { AuthLayout } from "~/components/auth/AuthLayout";
import { AuthPage } from "~/components/auth/AuthPage";
import { NewPasswordInput } from "~/components/auth/NewPasswordInput";
import { authClient } from "~/lib/auth-client";

/** The link in the email leads here. */
export const Route = createFileRoute("/reset-password")({
  // Better Auth leaves the token out when the link has expired or was used
  validateSearch: z.object({ token: z.string().optional().catch(undefined) }),
  head: () => ({ meta: [{ title: "Choose a new password | Formion" }] }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const { token } = Route.useSearch();
  if (!token) {
    return (
      <AuthLayout
        title="This link no longer works"
        footer={<Link to="/forgot-password">Get a new link</Link>}
      >
        <p>It has expired or was already used.</p>
      </AuthLayout>
    );
  }
  return (
    <AuthPage
      title="Choose a new password"
      submitLabel="Save password"
      onSubmit={({ password }) =>
        authClient.resetPassword({ newPassword: password, token })
      }
      done="Your password is changed. You can log in with it now."
      footer={<Link to="/login">Go to log in</Link>}
    >
      <NewPasswordInput label="New password" />
    </AuthPage>
  );
}
