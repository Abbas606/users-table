import { existsSync } from "node:fs";
import { config } from "dotenv";
import express, { ErrorRequestHandler } from "express";
import { resolve } from "node:path";
import { Prisma, PrismaClient } from "@prisma/client";
import { z } from "zod";

const envPath = [
  resolve(process.cwd(), ".env"),
  resolve(process.cwd(), "..", ".env"),
  resolve(__dirname, "..", "..", ".env"),
].find(existsSync);

if (envPath) {
  config({ path: envPath });
}

const app = express();
const port = Number(process.env.PORT ?? 3001);
const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is missing. Set it in the project root .env file.");
}

const prisma = new PrismaClient({
  datasources: { db: { url: databaseUrl } },
});
const frontendDist = resolve(__dirname, "..", "..", "frontend", "dist");

const newUserSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Enter a valid email address").max(254),
});

app.use(express.json());

app.get("/api/users", async (_request, response, next) => {
  try {
    const users = await prisma.user.findMany({ orderBy: { id: "desc" } });
    response.json(users.map(toUserResponse));
  } catch (error) {
    next(error);
  }
});

app.post("/api/users", async (request, response, next) => {
  const parsed = newUserSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({
      error: parsed.error.issues[0]?.message ?? "Invalid user data",
    });
    return;
  }

  try {
    const user = await prisma.user.create({ data: parsed.data });
    response.status(201).json(toUserResponse(user));
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      response.status(409).json({ error: "A user with this email already exists" });
      return;
    }
    next(error);
  }
});

function toUserResponse(user: {
  id: bigint;
  name: string;
  email: string;
  createdAt: Date;
}) {
  return {
    id: user.id.toString(),
    name: user.name,
    email: user.email,
    created_at: user.createdAt,
  };
}

if (existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get("*", (request, response, next) => {
    if (request.path.startsWith("/api/")) {
      next();
      return;
    }

    response.sendFile(resolve(frontendDist, "index.html"), (error) => {
      if (error) {
        next(error);
      }
    });
  });
}

const handleError: ErrorRequestHandler = (error, _request, response, _next) => {
  console.error("Request failed:", error);

  const code =
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
      ? error.code
      : "";
  const databaseErrors: Record<string, string> = {
    P1000: "PostgreSQL rejected the database credentials. Check DATABASE_URL.",
    P1001: "Could not connect to PostgreSQL. Check that the server is running and DATABASE_URL is correct.",
    P1003: "The PostgreSQL database was not found. Check DATABASE_URL.",
    P2021: "The users table is missing. Apply db/schema.sql.",
  };
  const databaseError = databaseErrors[code];
  if (databaseError) {
    response.status(503).json({ error: databaseError });
    return;
  }

  response.status(500).json({ error: "An unexpected server error occurred" });
};

app.use(handleError);

const server = app.listen(port, "0.0.0.0", () => {
  console.log(`Users app listening on port ${port}`);
});

const shutdown = async () => {
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
