import mongoose from "mongoose";

const connectDb = async () => {
  try {
    if (!process.env.MONGODB_URL) {
      throw new Error("MONGODB_URL is missing in .env");
    }

    await mongoose.connect(process.env.MONGODB_URL, {
      serverSelectionTimeoutMS: 10000,
      family: 4,
    });

    console.log("DB connected successfully");
  } catch (error) {
    console.log("DB error:", error.message);
    console.log("Server is still running. Check internet/DNS, MongoDB Atlas IP access, or MONGODB_URL.");
  }
};

export default connectDb;
