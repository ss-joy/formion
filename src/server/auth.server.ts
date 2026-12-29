import { getRequestHeaders } from "@tanstack/react-start/server";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { tanstackStartCookies } from "better-auth/tanstack-start";
import { prisma } from "./db.server";

/** Reads BETTER_AUTH_SECRET and BETTER_AUTH_URL from the environment. */
export const auth = betterAuth({
  appName: "Formion",
  database: prismaAdapter(prisma, { provider: "postgresql", transaction: true }),
  emailAndPassword: { enabled: true },
  // Must stay the last plugin
  plugins: [tanstackStartCookies()],
});

/** The logged-in user, or null. */
export async function getSessionUser() {
  const session = await auth.api.getSession({ headers: getRequestHeaders() });
  if (!session) return null;
  const { id, name, email } = session.user;
  return { id, name, email };
}
