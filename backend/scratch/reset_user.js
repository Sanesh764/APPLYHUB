const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const User = require("../models/User");

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  await User.updateOne(
    { email: "sanesh7644@gmail.com" },
    { $set: { failedLoginAttempts: 0 }, $unset: { lockUntil: "" } }
  );
  console.log("Reset successful: failedLoginAttempts = 0, lock cleared.");
  process.exit(0);
}

run();
