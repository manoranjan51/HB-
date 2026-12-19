const mongoose = require('mongoose');

async function connectToDatabase() {
  const uri = process.env.MONGODB_URI;

  if (typeof uri !== 'string' || uri.trim() === '') {
    throw new Error('MONGODB_URI is required. Set it in server/.env before starting the API.');
  }

  await mongoose.connect(uri.trim(), {
    serverSelectionTimeoutMS: 10000
  });

  return mongoose.connection;
}

module.exports = connectToDatabase;
