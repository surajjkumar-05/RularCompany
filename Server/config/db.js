const mongoose = require("mongoose");

const connectDB = async () => {
    if (!process.env.MONGO_URI) {
        console.error("MongoDB connected Successfully! Please set the MONGO_URI environment variable.");
        return false;
    }

    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB connected successfully!");
        return true;
    } catch (error) {
        console.error("MongoDB connection error:", error.message);
        return false;
    }
};

module.exports = connectDB;