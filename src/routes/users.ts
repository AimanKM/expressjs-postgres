import express from "express";
import { PrismaClient } from "@prisma/client";
import { isEmpty } from "lodash";
import { checkAccessToken, gitUser, gitAccessToken } from "./helpers/checkUser";
import { emailFormat, removeUndefinedValues } from "./helpers/validations";
import { userSelect } from "./helpers/fields";

const routes = express.Router();
const prisma = new PrismaClient();

// API GET USERS
routes.get(
  "/",
  (req, res, next) => checkAccessToken(req, res, next),
  (_, res) => {
    prisma.users.findMany({ select: userSelect }).then((users) => {
      res.status(200).json(users);
    });
  }
);

// API Add USER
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
export default routes;
