import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import { env } from "./env";

const pool = new Pool({ connectionString: env.DATABASE_URL, max: 1 });

await migrate(drizzle({ client: pool }), { migrationsFolder: "./drizzle" });
await pool.end();

console.log("Migrations applied");
