import { Prisma } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db/prisma";

const router = Router();

const newUserSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Enter a valid email address").max(254),
});

router.get("/", async (_request, response, next) => {
  try {
    const users = await prisma.user.findMany({ orderBy: { id: "desc" } });
    response.json(users.map(toUserResponse));
  } catch (error) {
    next(error);
  }
});

router.post("/", async (request, response, next) => {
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

export default router;
