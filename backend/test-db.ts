import { Signer } from '@aws-sdk/rds-signer';
import { Client } from 'pg';

async function run() {
    const hostname = 'database-1.cluster-cizg4squqq7r.us-east-1.rds.amazonaws.com';
    const port = 5432;
    const username = 'postgres';
    const region = 'us-east-1';

    console.log("Generating RDS auth token programmatically...");
    
    // NOTE: This requires AWS credentials to be available in your environment.
    // If running locally, you might need to run this script like:
    // AWS_PROFILE=your-profile npx ts-node test-db.ts
    // or set AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY in your .env file.
    const signer = new Signer({
        hostname,
        port,
        username,
        region,
    });
    
    let token;
    try {
        token = await signer.getAuthToken();
        console.log("Token generated successfully!");
    } catch (e) {
        console.error("Failed to generate token. Make sure AWS CLI credentials are set up and accessible to Node.js!");
        console.error(e);
        return;
    }
    
    console.log("Connecting to database...");
    const client = new Client({
        host: hostname,
        port: port,
        database: 'postgres',
        user: username,
        password: token,
        ssl: {
            rejectUnauthorized: false
        }
    });

    try {
        await client.connect();
        console.log("Connected successfully! ✅");
        
        const res = await client.query('SELECT NOW() as time');
        console.log("Time from DB:", res.rows[0].time);
        
        const tables = await client.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
        `);
        
        if (tables.rows.length === 0) {
            console.log("No tables found in the public schema.");
        } else {
            console.log("Tables in public schema:");
            console.table(tables.rows.map(r => r.table_name));
        }
        
    } catch (error) {
        console.error("Database Connection error:", error);
    } finally {
        await client.end();
    }
}

run();
