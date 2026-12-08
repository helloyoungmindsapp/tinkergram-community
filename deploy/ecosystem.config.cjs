// PM2 process definition. Lives at /srv/tinkergram/ecosystem.config.cjs on the server.
// `current` is a symlink to the active release (see deploy/scripts/deploy.sh).
// Secrets are read from /etc/tinkergram/tinkergram.env (root-owned, mode 640), never from the repo.
// eslint-disable-next-line @typescript-eslint/no-require-imports -- PM2 loads this file as CommonJS
const fs = require("node:fs");

function readEnvFile(file) {
  const env = {};
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, "$2");
  }
  return env;
}

module.exports = {
  apps: [
    {
      name: "tinkergram",
      cwd: "/srv/tinkergram/current",
      script: "server.js", // Next.js standalone server
      instances: 1,
      exec_mode: "fork",
      max_memory_restart: "600M",
      env: {
        ...readEnvFile("/etc/tinkergram/tinkergram.env"),
        NODE_ENV: "production",
        PORT: "3100",
        // Only reachable through Nginx on the same machine.
        HOSTNAME: "127.0.0.1",
      },
      out_file: "/var/log/tinkergram/app.log",
      error_file: "/var/log/tinkergram/error.log",
      time: true,
    },
  ],
};
