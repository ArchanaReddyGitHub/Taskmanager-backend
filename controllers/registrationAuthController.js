import userModel from "../models/userModel.js";
import bcrypt from "bcrypt"

const registerUser = async (req, res) => {
    try {
        const {
            name,
            email,
            password
        } = req.body;

        //validate name
        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Name is required"
            });
        }
        //Validate name
        if (typeof email !== "string" || !email.trim()) {
            return res.status(400).json({
                success: false,
                message: "Email is required"
            });
        }

        //Validate password 
        if (typeof password !== "string" || !password) {
            return res.status(400).json({
                success: false,
                message: "Password is required"
            });
        }

        //validate email format
        const emailTrimLowercase = email.trim().toLowerCase();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(emailTrimLowercase)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address Ex: test@text.com"
            });
        }

        //validate password length
        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters"
            })
        }

        //Validate role
        // const role = String(req.body.role || "user").trim().toLowerCase();
        const role = "user"

        if (!["user", "admin"].includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid role name. Allowed roles: user, admin"
            });
        }
        //check whether email already exists
        const existingUser = await userModel.findOne({
            email: emailTrimLowercase
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        //Hash password
        const hashPassword = await bcrypt.hash(password, 12);



        //Create new user
        const newUser = await userModel.create({
            name: name.trim(),
            email: emailTrimLowercase,
            password: hashPassword,
            role
        });

        //Created newauser response
        return res.status(201).json({
            success: true,
            message: "New user registered successfully",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        });
    } catch (error) {
        console.error("Registration error:", error);

        //handle duplicate email index error
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            })
        }

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}

export default registerUser