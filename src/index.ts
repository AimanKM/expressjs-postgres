require("dotenv").config();
import bodyParser from "body-parser";
import express from "express";
import { PrismaClient } from "@prisma/client";
const timeout = require("connect-timeout");
// const userRouter = require("./routes/users");
const authRouter = require("./routes/auth");

const prisma = new PrismaClient();

const app = express();
const port = process.env.PORTww || 3333;

app.use(timeout("120s"));
app.use(bodyParser.json());
app.use(bodyParser.raw({ type: "application/vnd.custom-type" }));
app.use(bodyParser.text({ type: "text/html" }));

app.use("/api/auth", authRouter, express.urlencoded({ extended: true }));
// app.use("/api/users", userRouter);

app.get("/", (_, res) => {
  res.json({ success: true, message: "API Server is up" });
});

app.listen(port, () => {
  console.log(`Example app listening at http://localhost:${port}`);
});
