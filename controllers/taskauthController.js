import mongoose from "mongoose";
import taskModel from "../models/taskModel.js";

export const createTask = async (req, res) => {
    try {
        const {
            title,
            description,
            status,
            priority,
            dueDate
        } = req.body;

        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "task title is required"
            })
        }

        //check duplicate task for the same user
        const existingTask = await taskModel.findOne({
            title: title.trim(),
            description: typeof description === "string" ? description.trim() : "",
            createdBy: req.user._id
        })
        if (existingTask) {
            return res.status(409).json({
                success: false,
                message: "This task already exists, please create a different rask."
            })
        }
        //create new task
        const newtask = await taskModel.create({
            title: title.trim(),
            description,
            status,
            priority,
            dueDate: dueDate || null,
            createdBy: req.user._id
        });
        return res.status(201).json({
            success: true,
            message: "New Task created successfullu",
            task: newtask
        });
    } catch (error) {
        console.error("Create Task error : ", error);

        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}

export const getAllTasks = async (req, res) => {
    try {
        const filter = req.user.role === "admin" ? {} : {
            createdBy: req.user._id
        };

        const existingTask = await taskModel.find(filter).populate("createdBy", "name email").sort({
            createdAt: -1
        });

        return res.status(200).json({
            success: true,
            message: "Task find successfully",
            count: existingTask.length,
            existingTask
        })
    } catch (error) {
        console.error("get task errors", error)
        return res.status(500).json({
            success: false,
            message: "Internal Server error"
        })
    }
}

export const updateTask = async (req, res) => {
    try {
        const {
            id
        } = req.params;

        //Validate mongoDb task Id
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task Id"
            });
        }
        //allow fields to be updated
        const allowedFields = ["title", "description", "status", "priority", "dueDate"];

        const updateData = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        });

        //Validate title if provided
        if (updateData.title !== undefined) {

            if (typeof updateData.title !== "string" || !updateData.title.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Task title cannot be empty"
                });
            }
        }
        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide at least ona valid field to update"
            });
        }
        const updatedTask = await taskModel.findByIdAndUpdate(id, updateData, {
            new: true,
            runValidators: true
        });

        if (!updatedTask) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }
        return res.status(200).json({
            success: true,
            message: "Task updated successfully",
            existingTask: updatedTask
        })
    } catch (error) {
        console.error("Update task error", error);

        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: error.message
            })
        }
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}

export const deleteTask = async (req, res) => {
    try {
        const {
            id
        } = req.params;

        //validate mongoDb id
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task Id"
            });
        }

        const deleteTask = await taskModel.findByIdAndDelete(id);

        if (!deleteTask) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            })
        }

        return res.status(200).json({
            success: true,
            message: "Task deleted succefully"
        })
    } catch (error) {
        console.error("Delete task error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}