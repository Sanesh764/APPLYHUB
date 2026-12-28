const path = require("path");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const cookieParser = require("cookie-parser");
const useragent = require("express-useragent");
const connectDB = require("./config/db");
const logger = require("./config/logger");
const { apiLimiter } = require("./middleware/rateLimiter");
const errorHandler = require("./middleware/errorHandler");
const notFoundHandler = require("./middleware/notFound");

// Route imports
const authRoutes = require("./routes/auth.routes");
const profileRoutes = require("./routes/profile.routes");
const resumeRoutes = require("./routes/resume.routes");
const jobRoutes = require("./routes/job.routes");
const applicationRoutes = require("./routes/application.routes");
const notificationRoutes = require("./routes/notification.routes");
const aiRoutes = require("./routes/ai.routes");
const systemRoutes = require("./routes/system.routes");

const app = express();

// Trust Vercel / reverse-proxy headers for accurate client IP & rate limiting
app.set("trust proxy", 1);

// 1. Security HTTP Headers

app.use(helmet());

// 2. CORS configuration (allowing credentials for secure HttpOnly cookie exchange)
const configuredOrigins = [
  ...(process.env.FRONTEND_URL || "").split(","),
  ...(process.env.CORS_ORIGIN || "").split(","),
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "",
  process.env.VERCEL_BRANCH_URL ? `https://${process.env.VERCEL_BRANCH_URL}` : "",
]
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const allowedOrigins = [
  ...configuredOrigins,
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5174",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "https://main.ddzv29gajckkr.amplifyapp.com",
  "https://applyhub-tau.vercel.app",
];

const isOriginAllowed = (origin) => {
  if (!origin) return true; // Mobile apps, curl, server-to-server
  const normalizedOrigin = origin.replace(/\/+$/, "");
  // Allow any localhost or 127.0.0.1 port in development (e.g., 5173, 5174, 4173, 3000)
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(normalizedOrigin)) {
    return true;
  }
  // Allow deployed Amplify and Vercel frontend previews/deployments
  if (
    /^https:\/\/[a-z0-9-]+\.amplifyapp\.com$/i.test(normalizedOrigin) ||
    /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(normalizedOrigin)
  ) {
    return true;
  }
  return allowedOrigins.includes(normalizedOrigin);
};

app.use(
  cors({
    origin: function (origin, callback) {
      if (isOriginAllowed(origin)) {
        return callback(null, true);
      }
      logger.warn(`CORS: Disallowed origin "${origin}"`);
      return callback(null, false);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  })
);

// 3. Response Compression
app.use(compression());

// 4. Body Parsers (limits payload sizes for security)
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));

// 5. Cookie Parser
app.use(cookieParser());

// 6. User Agent Parser (helps identify client devices)
app.use(useragent.express());

// 7. Ensure MongoDB is connected on serverless cold starts
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

// 8. Global API Rate Limiter
app.use("/api/", apiLimiter);

// Serve static upload files
app.use("/uploads", express.static(path.join(__dirname, "public/uploads")));

// 8. API Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/profile", profileRoutes);
app.use("/api/v1/resumes", resumeRoutes);
app.use("/api/v1/jobs", jobRoutes);
app.use("/api/v1/applications", applicationRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1/ai", aiRoutes);
app.use("/api/v1/system", systemRoutes);

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({ status: "UP", timestamp: new Date() });
});

app.get("/", (req, res) => {
  res.status(200).json({ success: true, message: "ApplyHub API is running" });
});


// 9. Handle undefined routes (typed 404 → central handler)
app.use(notFoundHandler);

// 10. Global Error Handler (must be registered last)
app.use(errorHandler);

module.exports = app;
