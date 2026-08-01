import {Router} from "express";
import * as authController from "../controllers/authController.js";

const authRouter=Router();

authRouter.post('/register',authController.register);  
authRouter.get('/find-me',authController.findMe);
authRouter.get('/refreshtoken',authController.refreshToken);
authRouter.post('/logout',authController.logout);
authRouter.post('/logout-all',authController.logoutAll);

export default authRouter;