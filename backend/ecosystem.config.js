module.exports = {
  apps: [
    {
      name: 'rhinover-backend',
      script: 'dist/main.js',
      cwd: __dirname,
      exec_mode: 'cluster',
      instances: 1,
      autorestart: true,
 
      watch_options: {
        ignored: ['node_modules', 'test', '**/*.spec.ts', '**/*.test.ts'],
      },
 
      // 🔥 This loads all variables from .env file
      env_file: '.env',
 
      env: {
        NODE_ENV: 'development',
        PORT: 3001,
      },
    },
  ],
};