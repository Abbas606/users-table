import { ErrorRequestHandler } from "express";

const databaseErrors: Record<string, string> = {
  P1000: "PostgreSQL rejected the database credentials. Check DATABASE_URL.",
  P1001:
    "Could not connect to PostgreSQL. Check that the server is running and DATABASE_URL is correct.",
  P1003: "The PostgreSQL database was not found. Check DATABASE_URL.",
  P2021: "The users table is missing. Apply db/schema.sql.",
};

const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  console.error("Request failed:", error);

  const code =
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
      ? error.code
      : "";
  const databaseError = databaseErrors[code];
  if (databaseError) {
    response.status(503).json({ error: databaseError });
    return;
  }

  response.status(500).json({ error: "An unexpected server error occurred" });
};

export default errorHandler;
