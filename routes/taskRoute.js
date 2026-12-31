import express from "express";

import {
    createTask,
    getAllTasks,
    updateTask,
    deleteTask
} from "../controllers/taskauthController.js";
import {
    userAuthMiddleware,
    roleAuthMiddleware
} from "../authmiddleware/authMiddleWare.js";

const taskRouter = express.Router();

//Admin and User can create task
taskRouter.post("/", userAuthMiddleware, roleAuthMiddleware("user", "admin"), createTask);

//Admin can view all tasks. User can view only their own tasks.
taskRouter.get("/", userAuthMiddleware, roleAuthMiddleware("user", "admin"), getAllTasks);

//Only admin can update tasks
taskRouter.put("/:id", userAuthMiddleware, roleAuthMiddleware("admin"), updateTask);

//Only admin can delete tasks
taskRouter.delete("/:id", userAuthMiddleware, roleAuthMiddleware("admin"), deleteTask);

export default taskRouter