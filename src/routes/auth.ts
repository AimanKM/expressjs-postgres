import express from "express";
import { PrismaClient } from "@prisma/client";
import { isEmpty } from "lodash";
import { checkAccessToken, gitUser, gitAccessToken } from "./helpers/checkUser";
import { emailFormat } from "./helpers/validations";
import { removeUndefinedValues } from "./helpers/function";
import { userSelect } from "./helpers/fields";

const routes = express.Router();
const prisma = new PrismaClient();

// API LOGIN API= /api/auth/login
routes.post("/login", (req, res) => {
  const { email, password } = req.body;
  if (!emailFormat(email)) {
    return res.status(400).json({ message: "Invalid email address" });
  }
  prisma.users.findUnique({ where: { email } }).then((user) => {
    if (user?.id && user?.password === password) {
      prisma.access.create({ data: { userId: user?.id } }).then((access) => {
        return res.status(200).json({ accessToken: access.id });
      });
    } else
      res.status(400).json({ message: "Login failed, invalid information" });
  });
});

// API LOGIN API= /api/auth/sign_up
routes.post("/sign_up", (req, res) => {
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
});

// API LOGOUT API= /api/auth/logout
routes.post(
  "/logout",
  (req, res, next) => checkAccessToken(req, res, next),
  (req, res) => {
    const accessToken = req.headers["access-token"];
    if (accessToken) {
      prisma.access
        .delete({ where: { id: accessToken.toString() } })
        .then(() => res.status(200).json({ message: "Logout" }));
    }
  }
);

// API GET USER API= /api/auth/user
routes.get(
  "/user",
  (req, res, next) => checkAccessToken(req, res, next),
  (req, res) => {
    const accessToken = req.headers["access-token"];
    gitUser("access-token", accessToken?.toString()!).then((user) => {
      if (typeof user == "string") {
        return res
          .status(500)
          .send({ message: "Something went wrong on server!" });
      }
      res.status(200).json({ user: { user } });
    });
  }
);

// API Edit USER API= /api/auth/user
routes.put(
  "/user",
  (req, res, next) => checkAccessToken(req, res, next),
  (req, res) => {
    const accessToken = req.headers["access-token"]!;
    const { display_name, photoURL } = req.body;
    const data = removeUndefinedValues({ photoURL, display_name });
    if (!isEmpty(data)) {
      gitAccessToken(accessToken.toString()).then((uesr) => {
        prisma.users
          .update({
            select: userSelect,
            where: { id: uesr?.userId! },
            data: data,
          })
          .then((data) => {
            res.status(200).json({ message: "Successfully edit a user", data });
          });
      });
    } else res.status(500).json({ message: "Successfully edit a user" });
  }
);

export default routes;
