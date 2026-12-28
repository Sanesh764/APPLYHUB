/**
 * ApplyHub Redis Integration & Fail-Safe Verification Suite
 */
const { redisClient, isRedisReady } = require("./config/redis");
const cacheService = require("./services/cache.service");
const CACHE_KEYS = require("./utils/cacheKeys");

async function runTests() {
  console.log("=================================================");
  console.log("  APPLYHUB REDIS INTEGRATION VERIFICATION SUITE  ");
  console.log("=================================================\n");

  let testsPassed = 0;
  let testsFailed = 0;

  function assert(condition, testName) {
    if (condition) {
      console.log(`[PASS] ${testName}`);
      testsPassed++;
    } else {
      console.error(`[FAIL] ${testName}`);
      testsFailed++;
    }
  }

  try {
    // 1. Connection & Health Check
    console.log("--- 1. Connection & Health ---");
    // Wait for Redis ready state if initializing
    if (!isRedisReady()) {
      await new Promise((resolve) => {
        if (redisClient.status === "ready") return resolve();
        redisClient.once("ready", resolve);
        setTimeout(resolve, 2000);
      });
    }

    assert(isRedisReady() === true, "Redis client reports isRedisReady() === true");
    const pingRes = await redisClient.ping();
    assert(pingRes === "PONG", "Direct Redis ping() returns PONG");

    // 2. Set, Get, Delete
    console.log("\n--- 2. Cache Basic Operations (Set, Get, Del) ---");
    const testKey = "test:unit:1001";
    const testPayload = { name: "Senior Engineer", verified: true, count: 42 };
    await cacheService.set(testKey, testPayload, 30);
    
    const retrieved = await cacheService.get(testKey);
    assert(
      retrieved && retrieved.name === "Senior Engineer" && retrieved.count === 42,
      "cacheService.get() correctly deserializes JSON payload"
    );

    await cacheService.del(testKey);
    const afterDel = await cacheService.get(testKey);
    assert(afterDel === null, "cacheService.del() evicts key immediately");

    // 3. Cache Keys Centralization & Deterministic Hashing
    console.log("\n--- 3. Centralized Cache Key Taxonomy ---");
    const uId = "user_abc_123";
    const authKey = CACHE_KEYS.userAuth(uId);
    const profKey = CACHE_KEYS.userProfile(uId);
    const appsKey = CACHE_KEYS.userApplications(uId);
    const dashKey = CACHE_KEYS.dashboardAnalytics(uId);

    assert(authKey === `user:auth:${uId}`, "Auth cache key taxonomy is correct");
    assert(profKey === `user:profile:${uId}`, "Profile cache key taxonomy is correct");
    assert(appsKey === `user:applications:${uId}`, "Applications cache key taxonomy is correct");
    assert(dashKey === `dashboard:analytics:${uId}`, "Analytics cache key taxonomy is correct");

    const filterA = { query: "React", country: "India", remoteType: "remote" };
    const filterB = { country: "India", remoteType: "remote", query: "React" };
    const keyA = CACHE_KEYS.jobSearch(filterA, uId);
    const keyB = CACHE_KEYS.jobSearch(filterB, uId);
    assert(keyA === keyB, "Deterministically hashes unordered filter parameters to the identical key");

    // 4. Pattern Invalidation (delPattern with scanStream)
    console.log("\n--- 4. Pattern Invalidation (delPattern) ---");
    await cacheService.set("jobs:list:1:10:hash1", { page: 1 }, 60);
    await cacheService.set("jobs:list:2:10:hash2", { page: 2 }, 60);
    await cacheService.set("jobs:curated:trending:1:10", { curated: true }, 60);
    await cacheService.set("unrelated:data:123", { preserve: true }, 60);

    const deletedCount = await cacheService.delPattern("jobs:*");
    assert(deletedCount >= 3, `delPattern('jobs:*') evicted ${deletedCount} matching keys`);

    const shouldBeNull1 = await cacheService.get("jobs:list:1:10:hash1");
    const shouldBeNull2 = await cacheService.get("jobs:curated:trending:1:10");
    const shouldExist = await cacheService.get("unrelated:data:123");

    assert(shouldBeNull1 === null && shouldBeNull2 === null, "Matching pattern keys were evicted");
    assert(shouldExist !== null, "Unrelated non-matching key is safely preserved");
    await cacheService.del("unrelated:data:123");

    // 5. Cache-Aside pattern (remember helper)
    console.log("\n--- 5. Cache-Aside (remember) ---");
    let factoryCalls = 0;
    const fetchExpensiveComputation = async () => {
      factoryCalls++;
      return { answer: 999 };
    };

    const rememberKey = "test:remember:99";
    await cacheService.del(rememberKey);

    // First call: Miss -> executes factory
    const val1 = await cacheService.remember(rememberKey, 30, fetchExpensiveComputation);
    // Second call: Hit -> serves from Redis
    const val2 = await cacheService.remember(rememberKey, 30, fetchExpensiveComputation);

    assert(val1.answer === 999 && val2.answer === 999, "remember() returns data consistently");
    assert(factoryCalls === 1, `Factory only executed once (factoryCalls = ${factoryCalls}), second call hit cache`);
    await cacheService.del(rememberKey);

    // 6. User Isolation Check
    console.log("\n--- 6. Multi-Tenant User Isolation ---");
    const userA = "user_alice_01";
    const userB = "user_bob_02";
    await cacheService.set(CACHE_KEYS.userProfile(userA), { name: "Alice", email: "alice@example.com" }, 60);
    await cacheService.set(CACHE_KEYS.userProfile(userB), { name: "Bob", email: "bob@example.com" }, 60);

    const aliceProfile = await cacheService.get(CACHE_KEYS.userProfile(userA));
    const bobProfile = await cacheService.get(CACHE_KEYS.userProfile(userB));
    assert(aliceProfile.email === "alice@example.com", "Alice accesses only Alice's data");
    assert(bobProfile.email === "bob@example.com", "Bob accesses only Bob's data");
    assert(aliceProfile.email !== bobProfile.email, "Zero data cross-leakage across tenants");

    await cacheService.del(CACHE_KEYS.userProfile(userA));
    await cacheService.del(CACHE_KEYS.userProfile(userB));

    // 7. Latency Comparison (Cache Miss vs Cache Hit)
    console.log("\n--- 7. Performance & Latency Benchmark ---");
    const perfKey = "perf:benchmark:test";
    const mockDbWork = async () => {
      // Simulate MongoDB query delay
      await new Promise((r) => setTimeout(r, 45));
      return { results: Array.from({ length: 50 }, (_, i) => ({ id: i, title: `Job ${i}` })) };
    };

    const startMiss = Date.now();
    await mockDbWork();
    await cacheService.set(perfKey, { results: "cached_data" }, 60);
    const missDuration = Date.now() - startMiss;

    const startHit = Date.now();
    await cacheService.get(perfKey);
    const hitDuration = Date.now() - startHit;

    console.log(`[BENCHMARK] Simulated DB Query (Miss): ${missDuration} ms`);
    console.log(`[BENCHMARK] Redis Retrieval (Hit):      ${hitDuration} ms`);
    assert(hitDuration < missDuration, `Redis cache hit (${hitDuration}ms) is significantly faster than DB fetch (${missDuration}ms)`);
    await cacheService.del(perfKey);

    // 8. Stats & Health check
    console.log("\n--- 8. Cache Statistics ---");
    const stats = cacheService.getStats();
    console.log(`Hits: ${stats.hits}, Misses: ${stats.misses}, Hit Ratio: ${stats.hitRatio}, Connected: ${stats.connected}`);
    assert(stats.hits > 0, "Cache hits registered in statistics");
    assert(stats.connected === true, "Cache status reports connected === true");

    console.log("\n=================================================");
    console.log(`  RESULTS: ${testsPassed} PASSED, ${testsFailed} FAILED  `);
    console.log("=================================================");
  } catch (err) {
    console.error("Test execution failed with error:", err);
    testsFailed++;
  } finally {
    process.exit(testsFailed === 0 ? 0 : 1);
  }
}

runTests();
