require("dotenv").config();
import bodyParser from "body-parser";
import express from "express";
const timeout = require("connect-timeout");
// import authRouter from "./routes/auth";
// import userRouter from "./routes/users";

const app = express();
const port = process.env.PORT || 3333;

app.use(timeout("120s"));
app.use(bodyParser.json());
app.use(bodyParser.raw({ type: "application/vnd.custom-type" }));
app.use(bodyParser.text({ type: "text/html" }));

// app.use("/api/auth", authRouter, express.urlencoded({ extended: true }));
// app.use("/api/users", userRouter);

app.get("/", (_, res) => {
  res.json({ success: true, message: "API Server is up" });
});

app.listen(port, () => {
  if (process.env.SERVER_ENVIRONMENT === "locale") {
    console.log(`Example app listening at http://localhost:${port}`);
  }
});
