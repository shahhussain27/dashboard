import mongoose from "mongoose";
import User from "@/models/User";

const createAdmin = async () => {
  const admin = await User.findOne({ role: "admin" });

  if (!admin) {
    await User.create({
      username: "admin",
      password: "admin123",
      role: "admin",
      permissions: ["*"], // admin has everything
    });

    console.log("Default admin created");
  }
};

export const connectDB = async () => {
  if (mongoose.connection.readyState >= 1) return;

  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: "attendanceDB",
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 45000,
    });
    console.log("MongoDB connected successfully.");
    await createAdmin();
  } catch (error) {
    console.error("Error connecting to MongoDB:", error.message);
    throw error;
  }
};
