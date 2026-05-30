import {Router} from "express";
import * as authController from "../controllers/authController.js";

const authRouter=Router();

authRouter.post('/register',authController.register);  
authRouter.get('/find-me',authController.findMe);

export default authRouter;