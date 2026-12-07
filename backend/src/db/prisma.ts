import { PrismaClient } from "@prisma/client";
import { databaseUrl } from "../config/env";

export const prisma = new PrismaClient({
  datasources: { db: { url: databaseUrl } },
});
