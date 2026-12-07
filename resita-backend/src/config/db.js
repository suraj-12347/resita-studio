
import mongoose from "mongoose";
import { env } from "./env.js";

const connectDB = async () => {
  try {
    mongoose.set("strictQuery", true);

    const connection = await mongoose.connect(
      env.MONGODB_URI,
      {
        serverSelectionTimeoutMS: 10000,
      }
    );

    console.log("--------------------------------");
    console.log("DATABASE CONNECTED SUCCESSFULLY");
    console.log("--------------------------------");

    console.log("Database Host:", connection.connection.host);
    console.log("Database Name:", connection.connection.name);
    console.log("Mongoose State:", mongoose.connection.readyState);

    return connection;

  } catch (error) {
    console.error("--------------------------------");
    console.error("DATABASE CONNECTION FAILED");
    console.error("--------------------------------");

    console.error("Error:", error.message);

    throw error;
  }
};

export default connectDB;
