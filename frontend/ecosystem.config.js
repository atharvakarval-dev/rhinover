module.exports = {
  apps: [
    {
      name: 'rhinover-frontend',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 4000',
      instances: 1,
      exec_mode: 'fork',
      node_args: '--max-old-space-size=256',
      autostart: true,
      restart_delay: 3000,
      watch: false,
      max_memory_restart: '250M',
      env_file: '.env',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};