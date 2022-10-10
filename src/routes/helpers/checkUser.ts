import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { isEmpty } from "lodash";
import { userSelect } from "./fields";

const prisma = new PrismaClient();

export const gitAccessToken = async (accessToken: String) => {
  return prisma.access.findFirst({ where: { id: accessToken.toString() } });
};

export const checkAccessToken = (
  req: Request,
  res: Response,
  next: Function
) => {
  const accessToken = req.headers["access-token"];
  if (accessToken) {
    gitAccessToken(accessToken.toString()).then((data) => {
      if (!isEmpty(data)) next();
      else res.status(401).json({ message: "Unauthorized" });
    });
  } else res.status(401).json({ message: "Unauthorized" });
};

export const gitUser = async (key: String, data: String | Number) => {
  if (key === "access-token" && typeof data === "string") {
    return prisma.users.findFirst({
      select: userSelect,
      where: { accesses: { some: { id: data } } },
    });
  }
  if (key === "id" && typeof data === "number") {
    return prisma.users.findFirst({ select: userSelect, where: { id: data } });
  }
  if (key === "email" && typeof data === "string") {
    return prisma.users.findFirst({
      select: userSelect,
      where: { email: data },
    });
  }
  return `Error type is ${typeof data} and key is ${key}`;
};
