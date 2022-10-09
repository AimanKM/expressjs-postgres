import express from "express";
import { PrismaClient } from "@prisma/client";
import { isEmpty } from "lodash";
import { checkAccessToken, gitUser, gitAccessToken } from "./helpers/checkUser";
import { emailFormat, removeUndefinedValues } from "./helpers/validations";
import { userSelect } from "./helpers/fields";

const routes = express.Router();
const prisma = new PrismaClient();

// API GET USERS API= /api/users
routes.get(
  "/",
  (req, res, next) => checkAccessToken(req, res, next),
  (_, res) => {
    prisma.users.findMany({ select: userSelect }).then((users) => {
      res.status(200).json(users);
    });
  }
);

// API Add USER API= /api/users/add
routes.post(
  "/add",
  (req, res, next) => checkAccessToken(req, res, next),
  (req, res) => {
    const { email, password, password_confirm, display_name } = req.body;
    if (!emailFormat(email)) {
      return res.status(400).json({ message: "Invalid email address" });
    }
    if (!email || !password || !display_name) {
      return res
        .status(400)
        .json({ message: "Email Password and Display Name are Required" });
    }
    if (password !== password_confirm) {
      return res.status(400).json({ message: "Password does not match" });
    }
    prisma.users.findFirst({ where: { email } }).then((userExists) => {
      if (isEmpty(userExists)) {
        prisma.users
          .create({
            data: { email, role: 0, password, display_name },
          })
          .then((uesr) => {
            res
              .status(200)
              .json({ message: "Successfully create a user", data: { uesr } });
          });
      } else {
        res.status(400).json({ message: "Email already in use" });
      }
    });
  }
);

// API DELETE USER API= /api/users/delete
routes.delete(
  "/delete",
  (req, res, next) => checkAccessToken(req, res, next),
  (req, res) => {
    const { userId } = req.query;
    if (!userId) {
      return res.status(400).send({ message: "There is an error in the data" });
    }
    prisma.users.findFirst({ where: { id: +userId } }).then((user) => {
      if (user) {
        prisma.access.deleteMany({ where: { userId: user.id } }).then(() => {
          prisma.users.delete({ where: { id: user.id } }).then(() => {
            return res
              .status(200)
              .send({ message: "User removed successfully" });
          });
        });
      } else {
        return res.status(400).send({ message: "User not found" });
      }
    });
  }
);
export default routes;
