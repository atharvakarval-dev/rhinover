module.exports = {
  apps: [
    {
      name: 'rhinover-backend',
      script: 'dist/main.js',
      cwd: __dirname,
      exec_mode: 'fork',
      instances: 1,
      autorestart: true,
      max_memory_restart: '300M',
      node_args: '--max-old-space-size=256',

      watch_options: {
        ignored: ['node_modules', 'test', '**/*.spec.ts', '**/*.test.ts'],
      },

      // 🔥 This loads all variables from .env file
      env_file: '.env',

      env: {
        NODE_ENV: 'production',
        PORT: 3001,
      },
    },
  ],
};