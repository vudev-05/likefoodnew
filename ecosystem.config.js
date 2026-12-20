/**
 * LIKEFOOD - PM2 process file (used by scripts/deploy.sh and deploy/setup-vps.sh).
 * Start:   pm2 start ecosystem.config.js --env production
 * Reload:  pm2 reload ecosystem.config.js --env production
 */
module.exports = {
  apps: [
    {
      name: process.env.LIKEFOOD_APP_NAME || "likefood",
      cwd: __dirname,
      script: "node_modules/next/dist/bin/next",
      args: `start -p ${process.env.LIKEFOOD_PORT || 3100} -H 127.0.0.1`,
      instances: 1,
      exec_mode: "fork",
      max_memory_restart: "1G",
      kill_timeout: 10000,
      out_file: "logs/out.log",
      error_file: "logs/error.log",
      merge_logs: true,
      time: true,
      env_production: {
        NODE_ENV: "production",
        NEXT_TELEMETRY_DISABLED: "1",
      },
    },
  ],
};
