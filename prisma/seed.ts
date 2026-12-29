/** Creates (or updates the password of) the admin account from .env. */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client.ts";

const { DATABASE_URL, SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD } = process.env;
if (!DATABASE_URL || !SEED_ADMIN_EMAIL || !SEED_ADMIN_PASSWORD) {
  throw new Error(
    "Set DATABASE_URL, SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in .env first.",
  );
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: DATABASE_URL }),
});

const email = SEED_ADMIN_EMAIL.toLowerCase();
const password = await bcrypt.hash(SEED_ADMIN_PASSWORD, 10);

await prisma.user.upsert({
  where: { email },
  create: { name: "Admin", email, password },
  update: { password },
});
await prisma.$disconnect();
console.log(`Admin account ready: ${email}`);
