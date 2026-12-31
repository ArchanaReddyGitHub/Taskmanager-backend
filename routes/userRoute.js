import express from "express";
import registerUser from "../controllers/registrationAuthController.js";
import loginUser from "../controllers/loginAuthController.js";


const userRouter = express.Router();

//POST / api/auth/register

userRouter.post("/register", registerUser);

userRouter.post("/login", loginUser);

export default userRouter;