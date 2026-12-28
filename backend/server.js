require("dotenv").config();
const app = require("./app");
const connectDB = require("./config/db.js");
const logger = require("./config/logger.js");
require("./config/redis.js");

if (!process.env.VERCEL) {
  // Handle Uncaught Exceptions in long-running server mode
  process.on("uncaughtException", (err) => {
    logger.error("UNCAUGHT EXCEPTION! Shutting down...", { error: err });
    process.exit(1);
  });

  // Connect to Database & start background cron jobs
  connectDB().then(() => {
    const cronService = require("./services/cron.service");
    cronService.init();
  });

  const port = process.env.PORT || 8080;
  const server = app.listen(port, () => {
    logger.info(`ApplyHub Backend is listening on port ${port} in ${process.env.NODE_ENV} mode`);
  });

  // Handle Unhandled Rejections
  process.on("unhandledRejection", (err) => {
    logger.error("UNHANDLED REJECTION! Shutting down gracefully...", { error: err });
    server.close(() => {
      process.exit(1);
    });
  });
}

module.exports = app;
