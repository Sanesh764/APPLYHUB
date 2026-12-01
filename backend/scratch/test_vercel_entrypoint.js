process.env.VERCEL = "1";
process.env.NODE_ENV = "production";
require("dotenv").config({ path: require("path").join(__dirname, "../.env") });

const http = require("http");
const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

async function testVercelEntrypoint() {
  // 1. Verify CJS require
  const appCjs = require("../app.js");
  if (typeof appCjs !== "function") {
    throw new Error(`Expected CJS export to be a function, got ${typeof appCjs}`);
  }
  console.log("[PASS] CJS require('../app.js') exports Express handler function");

  // 2. Verify ESM dynamic import (how Vercel Node launcher loads .cjs/.js)
  const appEsm = await import("../app.js");
  const handler = appEsm.default || appEsm;
  if (typeof handler !== "function") {
    throw new Error(`Expected ESM default export to be a function, got ${typeof handler}`);
  }
  console.log("[PASS] ESM import('../app.js').default exports Express handler function");

  // 3. Wrap handler in http.createServer (simulating Vercel serverless bridge)
  const server = http.createServer(handler);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  console.log(`[INFO] Ephemeral Vercel-bridge test server listening on ${baseUrl}`);

  const request = async (method, path, body = null) => {
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      // non-json
    }
    return { status: res.status, json, text };
  };

  try {
    // Test 1: Health endpoint
    const health = await request("GET", "/api/v1/system/health");
    console.log(`[TEST] GET /api/v1/system/health -> ${health.status}`, {
      success: health.json?.success,
      mongodb: health.json?.data?.mongodb,
      redis: health.json?.data?.redis,
    });
    if (health.status !== 200 || !health.json?.success) {
      throw new Error(`Health check failed: ${health.status} ${health.text}`);
    }

    // Test 2: Signup endpoint (validation check with invalid payload -> should return 400, not 500)
    const signup = await request("POST", "/api/v1/auth/signup/email", {
      name: "V",
      email: "not-an-email",
      password: "123",
    });
    console.log(`[TEST] POST /api/v1/auth/signup/email (validation) -> ${signup.status}`, {
      success: signup.json?.success,
      message: signup.json?.message,
    });
    if (signup.status >= 500) {
      throw new Error(`Signup returned 500: ${signup.text}`);
    }

    // Test 3: Login endpoint (non-existent user -> should return 401, not 500)
    const login = await request("POST", "/api/v1/auth/login/email", {
      email: "vercel_probe_nonexistent@example.com",
      password: "WrongPassword123!",
    });
    console.log(`[TEST] POST /api/v1/auth/login/email -> ${login.status}`, {
      success: login.json?.success,
      message: login.json?.message,
    });
    if (login.status !== 401) {
      throw new Error(`Expected 401 on invalid login, got ${login.status}: ${login.text}`);
    }

    // Test 4: Refresh-token endpoint (missing cookie -> should return 400, not 500)
    const refresh = await request("POST", "/api/v1/auth/refresh-token", {});
    console.log(`[TEST] POST /api/v1/auth/refresh-token -> ${refresh.status}`, {
      success: refresh.json?.success,
      message: refresh.json?.message,
    });
    if (refresh.status !== 400) {
      throw new Error(`Expected 400 on missing refresh token, got ${refresh.status}: ${refresh.text}`);
    }

    console.log("\n[ALL PASS] Vercel entrypoint verified end-to-end!");
  } finally {
    server.close();
  }
}

testVercelEntrypoint()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("[FAIL]", err);
    process.exit(1);
  });
