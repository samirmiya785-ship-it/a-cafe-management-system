import { Router } from "express";
import * as authController from "../controllers/auth.controllers.js";
const authRouter = Router();
authRouter.post("/register", authController.registerAdmin);
export default authRouter;