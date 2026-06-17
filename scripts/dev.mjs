import { spawn } from "node:child_process";
import { join } from "node:path";

const viteCli = join(process.cwd(), "node_modules", "vite", "bin", "vite.js");
const processes = [
  {
    name: "api",
    command: process.execPath,
    args: ["--no-warnings", "server/index.mjs"]
  },
  {
    name: "web",
    command: process.execPath,
    args: [viteCli, "--host", "127.0.0.1"]
  }
];

const children = processes.map((entry) => {
  const child = spawn(entry.command, entry.args, {
    cwd: process.cwd(),
    env: process.env,
    shell: false
  });

  child.stdout.on("data", (chunk) => process.stdout.write(`[${entry.name}] ${chunk}`));
  child.stderr.on("data", (chunk) => process.stderr.write(`[${entry.name}] ${chunk}`));
  child.on("exit", (code) => {
    if (code && code !== 0) {
      console.error(`[${entry.name}] exited with code ${code}`);
    }
  });

  return child;
});

function stopAll() {
  for (const child of children) {
    if (!child.killed) {
      child.kill();
    }
  }
}

process.on("SIGINT", () => {
  stopAll();
  process.exit(0);
});

process.on("SIGTERM", () => {
  stopAll();
  process.exit(0);
});