import userModel from "../models/userModel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const loginUser = async (req, res) => {

    try {
        const {
            email,
            password
        } = req.body;

        //validate input
        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Email and Password are required"
            });
        }

        //Find existing user email
        const existingUser = await userModel.findOne({
            email: email.trim().toLowerCase()
        });

        if (!existingUser) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        //Compare password with existing password
        const isPasswordMatch = await bcrypt.compare(password, existingUser.password);

        if (!isPasswordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configures");
        }

        //Generate JWT token
        const token = jwt.sign({
                id: existingUser._id,
                role: existingUser.role
            },
            process.env.JWT_SECRET, {
                expiresIn: "2d"
            }
        );

        //Send response
        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: existingUser._id,
                name: existingUser.name,
                email: existingUser.email,
                role: existingUser.role
            }
        });

    } catch (error) {
        console.error("Login error : ", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }

}
export default loginUser