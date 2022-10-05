import express, { request, response } from "express";
import { checkAccessToken, gitUser, gitAccessToken } from "./helpers/checkUser";
const routes = express.Router();

routes.get("/",
(req, res, next) => checkAccessToken(req, res, next),
);


export default routes;
