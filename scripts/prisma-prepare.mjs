import { execFileSync } from "node:child_process";

const databaseUrl = process.env.DATABASE_URL ?? "";
const isPostgres =
  databaseUrl.startsWith("postgresql://") || databaseUrl.startsWith("postgres://");

const schemaPath = isPostgres
  ? "prisma/schema.postgres.prisma"
  : "prisma/schema.prisma";

console.log(`Generating Prisma Client from ${schemaPath}...`);

const prismaBin = process.platform === "win32" ? "npx.cmd" : "npx";
execFileSync(prismaBin, ["prisma", "generate", `--schema=${schemaPath}`], {
  stdio: "inherit",
  env: {
    ...process.env,
    DATABASE_URL: databaseUrl || "file:./prisma/dev.db",
  },
});
