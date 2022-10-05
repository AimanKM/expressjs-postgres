import express, { request, response } from "express";
import { PrismaClient } from "@prisma/client";
import { emailFormat, removeUndefinedValues } from "./helpers/validations";
import { checkAccessToken, gitUser, gitAccessToken } from "./helpers/checkUser";
import { isEmpty } from "lodash";

const routes = express.Router();
const prisma = new PrismaClient();

// API LOGIN
routes.post("/login", (req, res) => {
  const { email, password } = req.body;
  if (!emailFormat(email)) {
    return res.status(400).json({ message: "Invalid email address" });
  }
  prisma.user.findUnique({ where: { email } }).then((user) => {
    if (user?.id && user?.password === password) {
      prisma.access.create({ data: { userId: user?.id } }).then((access) => {
        return res.status(200).json({ accessToken: access.id });
      });
    } else
      res.status(400).json({ message: "Login failed, invalid information" });
  });
});

// API LOGOUT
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

// API GET USER
routes.get(
  "/user",
  (req, res, next) => checkAccessToken(req, res, next),
  (req, res) => {
    const accessToken = req.headers["access-token"];
    gitUser(accessToken?.toString()!).then((uesr) => {
      res.status(200).json({
        user: {
          id: uesr?.id,
          role: uesr?.role,
          email: uesr?.email,
          photoURL: uesr?.photoURL,
          display_name: uesr?.display_name,
        },
      });
    });
  }
);

// API check USER
routes.put(
  "/user",
  (req, res, next) => checkAccessToken(req, res, next),
  (req, res) => {
    const accessToken = req.headers["access-token"]!;
    const { display_name, photoURL } = req.body;
    const data = removeUndefinedValues({ photoURL, display_name });
    if (!isEmpty(data)) {
      gitAccessToken(accessToken.toString()).then((uesr) => {
        prisma.user
          .update({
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
