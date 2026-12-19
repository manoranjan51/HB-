require('dotenv').config({
  path: require('node:path').join(__dirname, '.env')
});

const mongoose = require('mongoose');
const app = require('./app');
const connectToDatabase = require('./config/db');
const RevokedToken = require('./models/RevokedToken');
const User = require('./models/User');

const port = Number(process.env.PORT) || 5000;

function getSafeErrorMessage(error) {
  const message = error.message || 'Unknown error';
  return message.replace(/mongodb(\+srv)?:\/\/[^@\s]+@/gi, 'mongodb$1://[redacted]@');
}

async function startServer() {
  await connectToDatabase();
  await User.init();
  await RevokedToken.init();

  const server = await new Promise((resolve, reject) => {
    const httpServer = app.listen(port, () => resolve(httpServer));
    httpServer.once('error', reject);
  });

  console.log(`API server listening on port ${port}`);
  return server;
}

startServer().catch(async (error) => {
  console.error(`Failed to start API server: ${getSafeErrorMessage(error)}`);

  try {
    await mongoose.disconnect();
  } catch (disconnectError) {
    console.error(`MongoDB cleanup failed: ${getSafeErrorMessage(disconnectError)}`);
  }

  process.exitCode = 1;
});
