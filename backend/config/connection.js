const db = require('mysql2');
require('dotenv').config();

const connectionUri = process.env.MYSQL_URL || process.env.DATABASE_URL;
const isServerless = Boolean(process.env.VERCEL);
const connectionLimit = isServerless ? 5 : 10;

const shouldUseSsl = (hostOrUri) => {
    if (process.env.DB_SSL === 'false') {
        return false;
    }
    if (process.env.DB_SSL === 'true') {
        return true;
    }
    return String(hostOrUri || '').includes('tidbcloud.com');
};

let pool;
if (connectionUri) {
    console.log('Connecting to Database using connection URI');
    const poolConfig = {
        uri: connectionUri,
        waitForConnections: true,
        connectionLimit,
        queueLimit: 0,
        enableKeepAlive: true,
        keepAliveInitialDelay: 10000
    };

    if (shouldUseSsl(connectionUri)) {
        poolConfig.ssl = {
            minVersion: 'TLSv1.2',
            rejectUnauthorized: true
        };
    }

    pool = db.createPool(poolConfig);
} else {
    const host = process.env.DB_HOST || process.env.MYSQLHOST || '127.0.0.1';
    const user = process.env.DB_USER || process.env.MYSQLUSER;
    const password = process.env.DB_PASSWORD || process.env.MYSQLPASSWORD;
    const database = process.env.DB_NAME || process.env.MYSQLDATABASE;
    const port = process.env.DB_PORT || process.env.MYSQLPORT ? Number(process.env.DB_PORT || process.env.MYSQLPORT) : 3306;

    console.log('Connecting to Database host:', host, 'port:', port, 'user:', user, 'database:', database);

    const poolConfig = {
        host: host,
        user: user,
        password: password,
        database: database,
        port: port,
        waitForConnections: true,
        connectionLimit,
        queueLimit: 0,
        enableKeepAlive: true,
        keepAliveInitialDelay: 10000
    };

    if (shouldUseSsl(host)) {
        poolConfig.ssl = {
            minVersion: 'TLSv1.2',
            rejectUnauthorized: true
        };
    }

    pool = db.createPool(poolConfig);
}

// Tes koneksi saat pertama kali diinisialisasi
pool.getConnection((err, connection) => {
    if (err) {
        console.error('Error connecting to the database pool:', err);
        return;
    }
    console.log('Connected to the database pool successfully!');
    connection.release();
});

module.exports = pool;