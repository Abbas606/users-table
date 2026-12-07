import app from "./app";
import { port } from "./config/env";
import { prisma } from "./db/prisma";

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
