const { spawn } = require("node:child_process");
const path = require("node:path");

const projectRoot = path.resolve(__dirname, "..");
const children = [
  spawn(process.execPath, [path.join(projectRoot, "node_modules", "react-scripts", "scripts", "start.js")], {
    cwd: projectRoot,
    env: process.env,
    stdio: "inherit",
  }),
  spawn(process.execPath, ["--watch", path.join(projectRoot, "server", "index.js")], {
    cwd: projectRoot,
    env: process.env,
    stdio: "inherit",
  }),
];

let stopping = false;
function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    if (child.exitCode === null) child.kill();
  }
  process.exitCode = code;
}

for (const child of children) {
  child.on("error", (error) => {
    console.error("Could not start an app service:", error.message);
    stop(1);
  });
  child.on("exit", (code) => {
    if (!stopping) stop(code || 1);
  });
}

process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));
