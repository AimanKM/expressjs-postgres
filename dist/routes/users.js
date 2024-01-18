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
const fields_1 = require("./helpers/fields");
const function_1 = require("./helpers/function");
const routes = express_1.default.Router();
const prisma = new client_1.PrismaClient();
// API GET USERS API= /api/users
routes.get("/", (req, res, next) => checkUser_1.checkAccessToken(req, res, next), (_, res) => {
    prisma.users.findMany({ select: fields_1.userSelect }).then((users) => {
        res.status(200).json(users);
    });
});
// API INDEX USER API= /api/users/:id
routes.get("/:id", (req, res, next) => checkUser_1.checkAccessToken(req, res, next), (req, res) => {
    const id = req.params.id;
    checkUser_1.gitUser("id", +id).then((user) => {
        if (user) {
            res.status(200).json(user);
        }
        else
            res.status(400).send({ message: "User not found" });
    });
});
// API Add USER API= /api/users/add
routes.post("/add", (req, res, next) => checkUser_1.checkAccessToken(req, res, next), (req, res) => {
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
// API DELETE USER API= /api/users/:id
routes.delete("/:id", (req, res, next) => checkUser_1.checkAccessToken(req, res, next), (req, res) => {
    const id = req.params.id;
    checkUser_1.gitUser("id", id.toString()).then((user) => {
        if (typeof user == "string") {
            return res
                .status(500)
                .send({ message: "Something went wrong on server!" });
        }
        if (user && typeof user !== "string") {
            prisma.access.deleteMany({ where: { userId: user.id } }).then(() => {
                prisma.users
                    .delete({ select: fields_1.userSelect, where: { id: user.id } })
                    .then(() => {
                    return res
                        .status(200)
                        .send({ message: "User removed successfully" });
                });
            });
        }
        else {
            return res.status(400).send({ message: "User not found" });
        }
    });
});
// API Edit USER API= /api/users/id
routes.put("/id", (req, res, next) => checkUser_1.checkAccessToken(req, res, next), (req, res) => {
    const id = req.params.id;
    const { display_name, photoURL } = req.body;
    const data = function_1.removeUndefinedValues({ photoURL, display_name });
    if (!lodash_1.isEmpty(data)) {
        checkUser_1.gitUser("id", +id).then((user) => {
            if (typeof user == "string") {
                return res
                    .status(500)
                    .send({ message: "Something went wrong on server!" });
            }
            if (user && typeof user !== "string") {
                prisma.users
                    .update({
                    select: fields_1.userSelect,
                    where: { id: user.id },
                    data: data,
                })
                    .then((data) => {
                    res
                        .status(200)
                        .json({ message: "Successfully edit a user", data });
                });
            }
            else
                res.status(400).send({ message: "User not found" });
        });
    }
    else
        res.status(500).json({ message: "no data" });
});
exports.default = routes;
