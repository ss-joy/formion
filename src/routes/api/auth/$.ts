import { createFileRoute } from "@tanstack/react-router";
import { auth } from "~/server/auth.server";

/** Sign up, log in and log out. Handled by Better Auth. */
export const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      GET: ({ request }) => auth.handler(request),
      POST: ({ request }) => auth.handler(request),
    },
  },
});
