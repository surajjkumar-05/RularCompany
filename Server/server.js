require("dotenv").config();
const cors = require("cors");
const express = require("express");
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");
const connectDB = require("./config/db");

const mongoSanitize = require("express-mongo-sanitize");
const helmet = require("helmet");

const testRoutes = require("./routes/testRoutes");
const authRoutes = require("./routes/authRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const reviewRoutes = require("./routes/reviewRoutes");

const app = express();
connectDB();

const PORT = process.env.PORT || 8080;

//middlewares
app.use(express.json());
app.use(cookieParser());

app.use(helmet());
// app.use(helmet({
//   crossOriginResourcePolicy: { policy: "cross-origin" }
// }));
// app.use(mongoSanitize());
// app.use(mongoSanitize({
//   allowDots: true,
//   replaceWith: '_',
// }));

const normalizeOrigin = (origin) => {
  try {
    return new URL(origin).origin;
  } catch {
    return origin.replace(/\/+$/, "");
  }
};

const allowedOrigins = [
  
  "http://localhost:5174",
  process.env.CLIENT_URL,
  ...(process.env.CORS_ORIGINS || "").split(","),
].filter(Boolean).map((origin) => normalizeOrigin(origin.trim()));

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(normalizeOrigin(origin))) {
      return callback(null, true);
    }

    try {
      const hostname = new URL(origin).hostname;
      if (/^(?:[^.]+\.)*rular-company(?:-[^.]+)*\.vercel\.app$/.test(hostname)) {
        return callback(null, true);
      }
    } catch {}

    callback(new Error("Origin not allowed by CORS"));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};
app.use(cors(corsOptions));

app.use("/api", (req, res, next) => {
  if (mongoose.connection.readyState === 0 || mongoose.connection.readyState === 3) {
    return res.status(503).json({ message: "Database unavailable" });
  }
  next();
});

//routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/categories", categoryRoutes);
app.use("/api/v1/services", serviceRoutes);
app.use("/api/v1/bookings", bookingRoutes);
app.use("/api/v1/reviews", reviewRoutes);

// app.use("/", testRoutes);

app.use((err, req, res, next) => {
  if (err.http_code === 401 && /^Unknown API key\b/.test(err.message || "")) {
    console.error(
      "Cloudinary rejected the configured API key. Check CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
    );
    return res.status(503).json({
      message: "Image uploads are unavailable. Configure valid Cloudinary credentials in Server/.env and restart the server.",
    });
  }

  console.log("--------------------------------");
  console.log("GLOBAL ERROR CAUGHT:");
  console.log(err.stack);
  console.log("Error Details:", JSON.stringify(err, null, 2));
  console.log("--------------------------------");
  res.status(500).json({ message: err.message, error: err });
});

app.listen(PORT, () => {
  console.log(`Server is running at: http://localhost:${PORT}`);
});
app.get("/", (req, res) => {
  res.send("RularCompany Backend is Running Successfully!");
});