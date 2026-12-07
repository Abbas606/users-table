import express from "express";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import errorHandler from "./middleware/errorHandler";
import usersRouter from "./routes/users";

const app = express();
const frontendDist = resolve(__dirname, "..", "..", "frontend", "dist");

app.use(express.json());
app.use("/api/users", usersRouter);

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

app.use(errorHandler);

export default app;
