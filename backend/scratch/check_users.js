const mongoose = require("mongoose");
const path = require("path");
const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const User = require("../models/User");
const AuditLog = require("../models/AuditLog");

async function check() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");

    const users = await User.find({}, "name email phone role isEmailVerified isPhoneVerified failedLoginAttempts lockUntil createdAt").lean();
    console.log("\n=== ALL REGISTERED USERS in DB ===");
    console.log(JSON.stringify(users, null, 2));

    const recentLogs = await AuditLog.find({ event: { $regex: /login/i } })
      .sort({ timestamp: -1 })
      .limit(10)
      .lean();
    console.log("\n=== RECENT LOGIN AUDIT LOGS ===");
    console.log(JSON.stringify(recentLogs, null, 2));

    process.exit(0);
  } catch (err) {
    console.error("Error inspecting database:", err);
    process.exit(1);
  }
}

check();
