const Redis = require("ioredis");
const rawLogger = require("./logger");
const logger = rawLogger?.default || rawLogger;

const log = {
  info: (msg) => (typeof logger?.info === "function" ? logger.info(msg) : console.log(msg)),
  warn: (msg) => (typeof logger?.warn === "function" ? logger.warn(msg) : console.warn(msg)),
  error: (msg) => (typeof logger?.error === "function" ? logger.error(msg) : console.error(msg)),
};

const REDIS_URL = process.env.REDIS_URL || "redis://127.0.0.1:6379";
const isLocalRedisUrl = /^redis:\/\/(localhost|127\.0\.0\.1)/i.test(REDIS_URL);
const REDIS_ENABLED =
  process.env.REDIS_ENABLED !== "false" &&
  !(process.env.VERCEL && (!process.env.REDIS_URL || isLocalRedisUrl));

let redisClient = null;
let isConnected = false;

if (REDIS_ENABLED) {
  try {
    redisClient = new Redis(REDIS_URL, {
      maxRetriesPerRequest: 2,
      enableReadyCheck: true,
      autoResubscribe: true,
      autoResendUnfulfilledCommands: false,
      connectTimeout: 5000,
      lazyConnect: false,
      retryStrategy(times) {
        if (times > 10) {
          log.warn("Redis: Max reconnect attempts reached. Operating in database-fallback mode.");
          return null; // Stop reconnecting after 10 attempts to avoid spamming logs
        }
        const delay = Math.min(times * 150, 3000);
        log.info(`Redis: Reconnecting in ${delay}ms (attempt ${times})...`);
        return delay;
      },
    });

    redisClient.on("connect", () => {
      log.info("Redis: TCP connection established.");
    });

    redisClient.on("ready", () => {
      isConnected = true;
      log.info("Redis: Server is ready to receive commands.");
    });

    redisClient.on("error", (err) => {
      isConnected = false;
      // Do not crash the application on Redis errors
      log.error(`Redis Error: ${err.message}`);
    });

    redisClient.on("close", () => {
      isConnected = false;
      log.warn("Redis: Connection closed.");
    });

    redisClient.on("reconnecting", () => {
      isConnected = false;
      log.info("Redis: Reconnecting...");
    });
  } catch (error) {
    log.error(`Redis Initialization Error: ${error.message}`);
    redisClient = null;
    isConnected = false;
  }
} else {
  log.info("Redis: Disabled via configuration (REDIS_ENABLED=false).");
}

/**
 * Check if Redis is operational and ready to serve commands
 */
const isRedisReady = () => {
  return REDIS_ENABLED && redisClient !== null && isConnected && redisClient.status === "ready";
};

module.exports = {
  redisClient,
  isRedisReady,
};
