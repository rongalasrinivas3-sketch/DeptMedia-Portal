const mongoose = require('mongoose');
const dns = require('dns');

// Configure Google & Cloudflare DNS resolvers to handle MongoDB Atlas SRV record lookup (querySrv ECONNREFUSED)
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (err) {
  console.warn('⚠️ Could not set custom DNS servers:', err.message);
}

const connectDB = async () => {
  try {
    let connUri = process.env.MONGODB_URI;

    if (!connUri || connUri.trim() === '') {
      console.log('ℹ MONGODB_URI not provided in .env. Initializing in-memory MongoDB server...');
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      connUri = mongoServer.getUri();
      console.log(`✅ In-Memory MongoDB running at: ${connUri}`);
    }

    const conn = await mongoose.connect(connUri);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;

