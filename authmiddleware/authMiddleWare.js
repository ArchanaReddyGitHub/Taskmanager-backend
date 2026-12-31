import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import userModel from "../models/userModel.js";

//User Authentication
export const userAuthMiddleware = async (req, res, next) => {
    try {
        //Get token from header authorization 
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Please provide a token."
            });
        }
        //Extract token
        const token = authHeader.split(" ")[1];

        //verify jwt token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        //validate userId from token
        if (!mongoose.isValidObjectId(decoded.id)) {
            return res.status(401).json({
                success: false,
                message: "Invalid authentication token"
            });
        }

        //Find user in DataBase
        const user = await userModel.findById(decoded.id).select("-password");
        //show error if not login user
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found. Please login again"
            });
        }
        //attach authenticated user to request
        req.user = user;

        //Continue with Next middleware or controller
        next();
    } catch (error) {
        if (error instanceof jwt.TokenExpiredError || error instanceof jwt.JsonWebTokenError) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token"
            });
        }
        console.error("Authentication error :", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}
//Role based authorization middleware
export const roleAuthMiddleware = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to access this resource"
            });
        }
        next();
    }

}