require('dotenv').config();
const { Signer } = require('@aws-sdk/rds-signer');
new Signer({
  region: process.env.AWS_REGION || 'us-east-1',
  hostname: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME
}).getAuthToken().then(console.log);
