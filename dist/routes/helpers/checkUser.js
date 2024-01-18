"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.gitUser = exports.checkAccessToken = exports.gitAccessToken = void 0;
const client_1 = require("@prisma/client");
const lodash_1 = require("lodash");
const fields_1 = require("./fields");
const prisma = new client_1.PrismaClient();
const gitAccessToken = (accessToken) => __awaiter(void 0, void 0, void 0, function* () {
    return prisma.access.findFirst({ where: { id: accessToken.toString() } });
});
exports.gitAccessToken = gitAccessToken;
const checkAccessToken = (req, res, next) => {
    const accessToken = req.headers["access-token"];
    if (accessToken) {
        exports.gitAccessToken(accessToken.toString()).then((data) => {
            if (!lodash_1.isEmpty(data))
                next();
            else
                res.status(401).json({ message: "Unauthorized" });
        });
    }
    else
        res.status(401).json({ message: "Unauthorized" });
};
exports.checkAccessToken = checkAccessToken;
const gitUser = (key, data) => __awaiter(void 0, void 0, void 0, function* () {
    if (key === "access-token" && typeof data === "string") {
        return prisma.users.findFirst({
            select: fields_1.userSelect,
            where: { accesses: { some: { id: data } } },
        });
    }
    if (key === "id" && typeof data === "number") {
        return prisma.users.findFirst({ select: fields_1.userSelect, where: { id: data } });
    }
    if (key === "email" && typeof data === "string") {
        return prisma.users.findFirst({
            select: fields_1.userSelect,
            where: { email: data },
        });
    }
    return `Error type is ${typeof data} and key is ${key}`;
});
exports.gitUser = gitUser;
