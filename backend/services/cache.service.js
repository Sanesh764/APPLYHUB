const { redisClient, isRedisReady } = require("../config/redis");
const logger = require("../config/logger");

const DEFAULT_TTL = parseInt(process.env.REDIS_DEFAULT_TTL, 10) || 600; // 10 minutes default

class CacheService {
  constructor() {
    this.hits = 0;
    this.misses = 0;
    logger.info("Cache Service: Redis-backed cache service initialized.");
  }

  /**
   * Safe JSON parse helper
   */
  _safeParse(data) {
    if (data === null || data === undefined) return null;
    try {
      return JSON.parse(data);
    } catch {
      return data;
    }
  }

  /**
   * Safe JSON stringify helper
   */
  _safeStringify(value) {
    if (value === null || value === undefined) return "";
    return typeof value === "object" ? JSON.stringify(value) : String(value);
  }

  /**
   * Retrieve item from Redis
   * @param {string} key
   * @returns {Promise<any|null>}
   */
  async get(key) {
    if (!isRedisReady()) {
      this.misses += 1;
      return null;
    }

    try {
      const data = await redisClient.get(key);
      if (data === null) {
        this.misses += 1;
        logger.debug(`Cache MISS: ${key}`);
        return null;
      }

      this.hits += 1;
      logger.debug(`Cache HIT: ${key}`);
      return this._safeParse(data);
    } catch (err) {
      this.misses += 1;
      logger.warn(`Cache get failed for key "${key}": ${err.message}. Falling back to database.`);
      return null;
    }
  }

  /**
   * Store item in Redis with TTL in seconds
   * @param {string} key
   * @param {any} value
   * @param {number} [ttlSeconds]
   */
  async set(key, value, ttlSeconds = DEFAULT_TTL) {
    if (!isRedisReady() || value === undefined) {
      return false;
    }

    try {
      const serialized = this._safeStringify(value);
      const ttl = Math.max(1, parseInt(ttlSeconds, 10) || DEFAULT_TTL);
      await redisClient.set(key, serialized, "EX", ttl);
      logger.debug(`Cache SET: ${key} (TTL: ${ttl}s)`);
      return true;
    } catch (err) {
      logger.warn(`Cache set failed for key "${key}": ${err.message}`);
      return false;
    }
  }

  /**
   * Delete a single key from Redis
   * @param {string} key
   */
  async del(key) {
    if (!isRedisReady()) return false;

    try {
      await redisClient.del(key);
      logger.debug(`Cache DEL: ${key}`);
      return true;
    } catch (err) {
      logger.warn(`Cache del failed for key "${key}": ${err.message}`);
      return false;
    }
  }

  /**
   * Non-blocking pattern deletion using SCAN stream
   * Avoids blocking Redis with KEYS command.
   * @param {string} pattern e.g. "jobs:list:*" or "user:applications:123:*"
   */
  async delPattern(pattern) {
    if (!isRedisReady()) return 0;

    try {
      let count = 0;
      const stream = redisClient.scanStream({
        match: pattern,
        count: 100,
      });

      return new Promise((resolve) => {
        stream.on("data", async (keys = []) => {
          if (keys.length > 0) {
            stream.pause();
            try {
              const pipeline = redisClient.pipeline();
              keys.forEach((k) => pipeline.unlink(k)); // UNLINK is non-blocking async delete
              await pipeline.exec();
              count += keys.length;
            } catch (err) {
              logger.warn(`Cache delPattern pipeline error on "${pattern}": ${err.message}`);
            } finally {
              stream.resume();
            }
          }
        });

        stream.on("end", () => {
          if (count > 0) {
            logger.debug(`Cache DEL PATTERN: "${pattern}" removed ${count} keys`);
          }
          resolve(count);
        });

        stream.on("error", (err) => {
          logger.warn(`Cache scanStream failed on pattern "${pattern}": ${err.message}`);
          resolve(count);
        });
      });
    } catch (err) {
      logger.warn(`Cache delPattern failed for "${pattern}": ${err.message}`);
      return 0;
    }
  }

  /**
   * Cache-Aside standard pattern:
   * 1. Check cache for key.
   * 2. If hit, return cached value.
   * 3. If miss, invoke fetchFn(), cache the result, and return it.
   * 4. If Redis is unavailable or throws, execute fetchFn() directly.
   *
   * @param {string} key
   * @param {number} ttlSeconds
   * @param {Function} fetchFn Async function that queries MongoDB or external source
   * @returns {Promise<any>}
   */
  async remember(key, ttlSeconds, fetchFn) {
    const cached = await this.get(key);
    if (cached !== null) {
      return cached;
    }

    // Cache Miss or Redis down -> Fetch from authoritative source
    const freshData = await fetchFn();

    // Cache only valid responses (never cache undefined or null)
    if (freshData !== undefined && freshData !== null) {
      // Fire-and-forget set to avoid adding latency to the response
      this.set(key, freshData, ttlSeconds).catch(() => {});
    }

    return freshData;
  }

  /**
   * Flush all Redis keys in current DB (maintenance/testing only)
   */
  async clear() {
    if (!isRedisReady()) return false;
    try {
      await redisClient.flushdb();
      logger.info("Cache Service: Flushed current Redis database.");
      return true;
    } catch (err) {
      logger.error(`Cache clear failed: ${err.message}`);
      return false;
    }
  }

  /**
   * Monitoring & Diagnostics stats
   */
  getStats() {
    const total = this.hits + this.misses;
    const hitRatio = total > 0 ? ((this.hits / total) * 100).toFixed(2) + "%" : "0.00%";
    return {
      connected: isRedisReady(),
      hits: this.hits,
      misses: this.misses,
      totalRequests: total,
      hitRatio,
    };
  }
}

module.exports = new CacheService();
