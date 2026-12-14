const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
const { MongoMemoryServer } = require('mongodb-memory-server');

let memoryServer = null;

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  const forceMemory = process.env.USE_MEMORY_DB === 'true';

  if (uri && !forceMemory) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 4000 });
      console.log(`MongoDB connected: ${uri}`);
      return { mode: 'external', uri };
    } catch (err) {
      console.warn(`Could not connect to external MongoDB (${err.message}). Falling back to in-memory MongoDB...`);
    }
  }

  const localBinary = path.join(process.env.HOME || '', '.local', 'mongodb', 'bin', 'mongod');
  const options = {};
  if (process.env.MONGOMS_SYSTEM_BINARY) {
    options.binary = { systemBinary: process.env.MONGOMS_SYSTEM_BINARY };
  } else if (fs.existsSync(localBinary)) {
    options.binary = { systemBinary: localBinary };
  }

  memoryServer = await MongoMemoryServer.create(options);
  const memUri = memoryServer.getUri();
  await mongoose.connect(memUri);
  console.log(`In-Memory MongoDB started & connected: ${memUri}`);
  return { mode: 'memory', uri: memUri };
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
  }
}

module.exports = { connectDB, disconnectDB };
