require("dotenv").config();
const app = require("./app");
const connectDB = require("./config/db.js");
const logger = require("./config/logger.js");
const redis=require("./config/redis.js");

// Handle Uncaught Exceptions
process.on("uncaughtException", (err) => {
  logger.error("UNCAUGHT EXCEPTION! Shutting down...", { error: err });
  process.exit(1);
});

// Connect to Database
connectDB().then(() => {
  // Initialize Background Jobs
  const cronService = require("./services/cron.service");
  cronService.init();
});

async function exampleUsage() {
  await redis.set("user:101", "Rahul", "EX", 3600);

  const name = await redis.get("user:101");
  console.log(name); // Output: Rahul
  const jobData = { title: "Software Engineer", status: "Applied" };
  await redis.set("job:55", JSON.stringify(jobData));
  const cachedJob = await redis.get("job:55");
  console.log(JSON.parse(cachedJob));

  await redis.del("user:101");
}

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