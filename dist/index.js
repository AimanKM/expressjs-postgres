"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv").config();
const body_parser_1 = __importDefault(require("body-parser"));
const express_1 = __importDefault(require("express"));
const timeout = require("connect-timeout");
// import authRouter from "./routes/auth";
// import userRouter from "./routes/users";
const app = express_1.default();
const port = process.env.PORT || 3333;
app.use(timeout("120s"));
app.use(body_parser_1.default.json());
app.use(body_parser_1.default.raw({ type: "application/vnd.custom-type" }));
app.use(body_parser_1.default.text({ type: "text/html" }));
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
