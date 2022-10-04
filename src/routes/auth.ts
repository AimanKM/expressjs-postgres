import express, { request, response } from "express";
import { PrismaClient } from "@prisma/client";

// type User = {
//   id?: string
//   name:
// }
const routes = express.Router();
const prisma = new PrismaClient();

// API LOGIN
routes.post("/login", (req, res) => {
  const { email, password } = req.body;
  prisma.user.findUnique({ where: { email } }).then((user) => {
    if (user?.id && user?.password === password) {
      prisma.access.create({ data: { userId: user?.id } }).then((access) => {
        return res.status(200).json({ accessToken: access.id });
      });
    } else {
      return res
        .status(400)
        .json({ message: "Login failed, invalid information" });
    }
  });
});

// API LOGIN
// routes.post( "/logout",
//   (req, res, next) => checkAuth(req, res, next),
//   (req, res) => {
//     const accessToken = req.headers["access-token"];
//     db.collection("access")
//       .doc(accessToken)
//       .delete()
//       .then(() => {
//         res.status(200).json({ message: "Logout" });
//       })
//       .catch((error) =>
//         res.status(500).json({ code: error, message: "Internal Server Error" })
//       );
//   }
// );

// routes.get("/git_user",
//   (req, res, next) => checkAuth(req, res, next),
//   (req, res) => {
//     const accessToken = req.headers["access-token"];
//     db.collection("access").doc(accessToken).get()
//       .then((doc) => {
//         db.collection("users").doc(doc.data().userId)
//           .get().then((docUser) => {
//             res.status(200).json({
//               user: {
//                 role: docUser.data()?.role,
//                 email: docUser.data()?.email,
//                 photoURL: docUser.data()?.photoURL,
//                 display_name: docUser.data()?.display_name,
//               },
//             });
//           });
//       })
//       .catch((error) =>
//         res.status(500).json({ code: error, message: "Internal Server Error" })
//       );
//   }
// );

module.exports = routes;
