import { existsSync } from "node:fs";
import { config } from "dotenv";
import { resolve } from "node:path";

const envPath = [
  resolve(process.cwd(), ".env"),
  resolve(process.cwd(), "..", ".env"),
  resolve(__dirname, "..", "..", "..", ".env"),
].find(existsSync);

if (envPath) {
  config({ path: envPath });
}

export const port = Number(process.env.PORT ?? 3001);
export const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is missing. Set it in the project root .env file.");
}
