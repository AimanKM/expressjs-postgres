import express from "express";
import { PrismaClient } from "@prisma/client";
import { isEmpty } from "lodash";
import { checkAccessToken, gitUser, gitAccessToken } from "./helpers/checkUser";
import { emailFormat } from "./helpers/validations";
import { userSelect } from "./helpers/fields";
import { removeUndefinedValues } from "./helpers/function";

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

// API INDEX USER API= /api/users/user
routes.get(
  "/user",
  (req, res, next) => checkAccessToken(req, res, next),
  (req, res) => {
    const { id } = req.query;
    if (!id) {
      return res.status(400).send({ message: "There is an error in the data" });
    }
    gitUser("id", id.toString()).then((user) => {
      res.status(200).json(user);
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
    gitUser("email", email.toString()).then((userExists) => {
      if (isEmpty(userExists)) {
        prisma.users
          .create({
            select: userSelect,
            data: { email, role: 0, password, display_name },
          })
          .then((uesr) => {
            res.status(200).json({
              message: "Successfully create a user",
              data: { uesr },
            });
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
    const { id } = req.query;
    if (!id) {
      return res.status(400).send({ message: "There is an error in the data" });
    }
    gitUser("id", id.toString()).then((user) => {
      if (user) {
        prisma.access.deleteMany({ where: { userId: user.id } }).then(() => {
          prisma.users
            .delete({ select: userSelect, where: { id: user.id } })
            .then(() => {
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

// API Edit USER API= /api/users/edit
routes.put(
  "/edit",
  (req, res, next) => checkAccessToken(req, res, next),
  (req, res) => {
    const { id } = req.query;
    const { display_name, photoURL } = req.body;
    const data = removeUndefinedValues({ photoURL, display_name });

    if (!id) {
      return res.status(400).send({ message: "There is an error in the data" });
    }
    if (!isEmpty(data)) {
      type User = {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        email: string;
        role: number;
        photoURL: string | null;
        display_name: string | null;
      } | null;

      gitUser("id", +id).then((user: User | false) => {
        if (user) {
          prisma.users
            .update({
              select: userSelect,
              where: { id: user.id },
              data: data,
            })
            .then((data) => {
              res
                .status(200)
                .json({ message: "Successfully edit a user", data });
            });
        }
      });
    } else res.status(500).json({ message: "Successfully edit a user" });
  }
);
export default routes;
