const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongod;

const connectDB = async () => {
  if (mongoose.connection.readyState >= 1) return;

  const uri = process.env.MONGO_URI;

  try {
    if (uri) {
      await mongoose.connect(uri);
      console.log('MongoDB connected');
      return;
    }

    try {
      await mongoose.connect('mongodb://127.0.0.1:27017/ai_career');
      console.log('MongoDB connected');
      return;
    } catch (localErr) {
      mongod = await MongoMemoryServer.create();
      const memoryUri = await mongod.getUri();
      await mongoose.connect(memoryUri);
      console.log('MongoDB connected (in-memory fallback)');
    }
  } catch (err) {
    console.error('MongoDB connection error', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
