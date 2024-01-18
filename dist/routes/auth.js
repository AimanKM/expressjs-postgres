"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const client_1 = require("@prisma/client");
const lodash_1 = require("lodash");
const checkUser_1 = require("./helpers/checkUser");
const validations_1 = require("./helpers/validations");
const function_1 = require("./helpers/function");
const fields_1 = require("./helpers/fields");
const routes = express_1.default.Router();
const prisma = new client_1.PrismaClient();
// API LOGIN API= /api/auth/login
routes.post("/login", (req, res) => {
    const { email, password } = req.body;
    if (!validations_1.emailFormat(email)) {
        return res.status(400).json({ message: "Invalid email address" });
    }
    prisma.users.findUnique({ where: { email } }).then((user) => {
        if ((user === null || user === void 0 ? void 0 : user.id) && (user === null || user === void 0 ? void 0 : user.password) === password) {
            prisma.access.create({ data: { userId: user === null || user === void 0 ? void 0 : user.id } }).then((access) => {
                return res.status(200).json({ accessToken: access.id });
            });
        }
        else
            res.status(400).json({ message: "Login failed, invalid information" });
    });
});
// API LOGIN API= /api/auth/sign_up
routes.post("/sign_up", (req, res) => {
    const { email, password, password_confirm, display_name } = req.body;
    if (!validations_1.emailFormat(email)) {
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
    checkUser_1.gitUser("email", email.toString()).then((userExists) => {
        if (lodash_1.isEmpty(userExists)) {
            prisma.users
                .create({
                select: fields_1.userSelect,
                data: { email, role: 0, password, display_name },
            })
                .then((uesr) => {
                res.status(200).json({
                    message: "Successfully create a user",
                    data: { uesr },
                });
            });
        }
        else {
            res.status(400).json({ message: "Email already in use" });
        }
    });
});
// API LOGOUT API= /api/auth/logout
routes.post("/logout", (req, res, next) => checkUser_1.checkAccessToken(req, res, next), (req, res) => {
    const accessToken = req.headers["access-token"];
    if (accessToken) {
        prisma.access
            .delete({ where: { id: accessToken.toString() } })
            .then(() => res.status(200).json({ message: "Logout" }));
    }
});
// API GET USER API= /api/auth/user
routes.get("/user", (req, res, next) => checkUser_1.checkAccessToken(req, res, next), (req, res) => {
    const accessToken = req.headers["access-token"];
    checkUser_1.gitUser("access-token", accessToken === null || accessToken === void 0 ? void 0 : accessToken.toString()).then((user) => {
        if (typeof user == "string") {
            return res
                .status(500)
                .send({ message: "Something went wrong on server!" });
        }
        res.status(200).json({ user: { user } });
    });
});
// API Edit USER API= /api/auth/user
routes.put("/user", (req, res, next) => checkUser_1.checkAccessToken(req, res, next), (req, res) => {
    const accessToken = req.headers["access-token"];
    const { display_name, photoURL } = req.body;
    const data = function_1.removeUndefinedValues({ photoURL, display_name });
    if (!lodash_1.isEmpty(data)) {
        checkUser_1.gitAccessToken(accessToken.toString()).then((uesr) => {
            prisma.users
                .update({
                select: fields_1.userSelect,
                where: { id: uesr === null || uesr === void 0 ? void 0 : uesr.userId },
                data: data,
            })
                .then((data) => {
                res.status(200).json({ message: "Successfully edit a user", data });
            });
        });
    }
    else
        res.status(500).json({ message: "Successfully edit a user" });
});
exports.default = routes;
