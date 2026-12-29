import { createHash, randomBytes } from "node:crypto";
import {
  deleteCookie,
  getCookie,
  setCookie,
} from "@tanstack/react-start/server";
import { prisma } from "./db.server";

const COOKIE = "formion_session";
const ONE_DAY = 24 * 60 * 60;

// Only the hash is stored, so a leaked database does not leak usable sessions
const hash = (token: string) =>
  createHash("sha256").update(token).digest("hex");

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");

  await prisma.session.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  await prisma.session.create({
    data: {
      id: hash(token),
      userId,
      expiresAt: new Date(Date.now() + ONE_DAY * 1000),
    },
  });

  setCookie(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ONE_DAY,
  });
}

/** The logged-in admin, or null. */
export async function getSessionUser() {
  const token = getCookie(COOKIE);
  if (!token) return null;

  const session = await prisma.session.findUnique({
    where: { id: hash(token) },
    include: { user: { select: { id: true, name: true, email: true } } },
  });
  return session && session.expiresAt > new Date() ? session.user : null;
}

export async function endSession() {
  const token = getCookie(COOKIE);
  if (token) await prisma.session.deleteMany({ where: { id: hash(token) } });
  deleteCookie(COOKIE, { path: "/" });
}
