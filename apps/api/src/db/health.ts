import { sql } from "drizzle-orm";
import { db } from "./client";

export async function checkDatabase(): Promise<boolean> {
  try {
    await db.execute(sql`select 1`);
    return true;
  } catch (error) {
    console.error("Database check failed", error);
    return false;
  }
}
