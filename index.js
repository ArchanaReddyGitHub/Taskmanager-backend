import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import connectDB from "./db.js";
//import userRouter from "./routes/userRoute.js";
import taskRouter from "./routes/taskRoute.js";
import authRouter from "./routes/authRoute.js";

dotenv.config();

const app = express()

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({
    extended: true
}))


app.get("/", (req, res) => {
    return res.status(200).json({
        success: true,
        message: "Task Manager API is working"
    })
})

//Appliocation routes
//app.use("/api/user", userRouter)

app.use("/api/auth", authRouter)

app.use("/api/task", taskRouter)

app.use((req, res) => {
    return res.status(404).json({
        success: false,
        message: "API route not found"
    })
})

//Start Server only after database connection
const port = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB()
        app.listen(port, () => {
            console.log(`Server started running on port ${port}`)
        })
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1)
    }
}
startServer()