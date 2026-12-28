const { execSync, spawn } = require("child_process");
const path = require("path");

// Apne system ka Nginx folder path (sirf yahan 1 baar set karna hai)
const NGINX_DIR = "C:\\Users\\ASUS\\nginx-1.31.11";
const NGINX_EXE = path.join(NGINX_DIR, "nginx.exe");
const CONF_PATH = path.join(process.cwd(), "nginx.conf");

const command = process.argv[2];

try {
  switch (command) {
    case "start": {
      // Background mein detached process ki tarah start karein
      const child = spawn(NGINX_EXE, ["-p", NGINX_DIR, "-c", CONF_PATH], {
        detached: true,
        stdio: "ignore",
      });
      child.unref();
      console.log("✅ Nginx started successfully using:", CONF_PATH);
      break;
    }

    case "test":
      execSync(`"${NGINX_EXE}" -p "${NGINX_DIR}" -c "${CONF_PATH}" -t`, {
        stdio: "inherit",
      });
      break;

    case "reload":
      execSync(`"${NGINX_EXE}" -p "${NGINX_DIR}" -c "${CONF_PATH}" -s reload`, {
        stdio: "inherit",
      });
      console.log("🔄 Nginx configuration reloaded!");
      break;

    case "stop":
      execSync(`"${NGINX_EXE}" -p "${NGINX_DIR}" -s stop`, {
        stdio: "inherit",
      });
      console.log("🛑 Nginx stopped!");
      break;

    default:
      console.log("Usage: node nginx.js <start | test | reload | stop>");
  }
} catch (error) {
  console.error("❌ Nginx command failed.");
  process.exit(1);
}
