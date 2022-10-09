import express, { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { isEmpty } from "lodash";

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

export const gitUser = async (accessToken: String) => {
  return prisma.users.findFirst({
    where: { accesses: { some: { id: accessToken.toString() } } },
  });
  // return gitAccessToken(accessToken).then((access) => {
  //   return prisma.user.findFirst({ where: { id: access?.userId! } });
  // });
};
