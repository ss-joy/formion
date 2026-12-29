import { redirect } from "@tanstack/react-router";
import { createMiddleware, createServerFn } from "@tanstack/react-start";
import { getSessionUser } from "./auth.server";

/** Every server function of the dashboard must use this. */
export const loggedIn = createMiddleware({ type: "function" }).server(
  async ({ next }) => {
    const user = await getSessionUser();
    if (!user) throw redirect({ to: "/login" });
    return next({ context: { user } });
  },
);

export const getCurrentUser = createServerFn().handler(() => getSessionUser());
