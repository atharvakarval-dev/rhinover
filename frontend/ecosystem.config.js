module.exports = {
  "apps": [
    {
      "name": "rhinover-webapp",
      "script": "node_modules/next/dist/bin/next",
      "args": "start -p 4000",
      "instances": 1,
      "exec_mode": "cluster",
      "autostart": true,
      "restart_delay": 5000,
      "watch": false,
      "max_memory_restart": "1G",
      "env_file": '.env',
      "env": {
        "NODE_ENV": "development"
      },
      "env_production": {
        "NODE_ENV": "production"
      },
      "env_test": {
        "NODE_ENV": "test"
      }
    }
  ]
}