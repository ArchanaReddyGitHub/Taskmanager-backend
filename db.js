import mongoose from "mongoose";

const connectDB = async () => {
    try {
        const connect = await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected successfully");

        console.log("MongoDB connected:", connect.connection.name);
        console.log("Host:", connect.connection.host);
    } catch (error) {
        console.error("MongoDb connection failed", error.message);
        throw error;
    };

}
export default connectDB