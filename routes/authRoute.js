import express from "express";
import registerUser from "../controllers/registrationAuthController.js";
import loginUser from "../controllers/loginAuthController.js";
import {
    userAuthMiddleware
} from "../authmiddleware/authMiddleWare.js";

const authRouter = express.Router();

authRouter.post("/register", registerUser);

authRouter.post("/login", loginUser);

//Protected test router
authRouter.get("/profile", userAuthMiddleware, (req, res) => {
    return res.status(200).json({
        success: true,
        message: "Authentication successful",
        user: req.user
    });
});
export default authRouter;