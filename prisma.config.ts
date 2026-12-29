import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "node prisma/seed.ts",
  },
  datasource: {
    // Not needed by commands such as "prisma generate", so don't fail when it is missing
    url: process.env.DATABASE_URL ?? "",
  },
});
