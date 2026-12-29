import { redirect } from "@tanstack/react-router";
import { createMiddleware, createServerFn } from "@tanstack/react-start";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "./db.server";
import { createSession, endSession, getSessionUser } from "./session.server";

/** Every admin server function must use this. */
export const adminOnly = createMiddleware({ type: "function" }).server(
  async ({ next }) => {
    if (!(await getSessionUser())) throw redirect({ to: "/login" });
    return next();
  },
);

export const getCurrentUser = createServerFn().handler(() => getSessionUser());

export const login = createServerFn({ method: "POST" })
  .validator(z.object({ email: z.string(), password: z.string() }))
  .handler(async ({ data }) => {
    const user = await prisma.user.findUnique({
      where: { email: data.email.trim().toLowerCase() },
    });
    if (!user || !(await bcrypt.compare(data.password, user.password))) {
      return { error: "Email or password is incorrect." };
    }
    await createSession(user.id);
    return { error: null };
  });

export const logout = createServerFn({ method: "POST" }).handler(() =>
  endSession(),
);
