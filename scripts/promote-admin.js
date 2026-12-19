require('dotenv').config({ path: require('node:path').join(__dirname, '..', 'server', '.env') });

const mongoose = require('mongoose');
const connectToDatabase = require('../server/config/db');
const User = require('../server/models/User');
const isAllowedEmailDomain = require('../server/utils/domainValidator');

async function promoteAdmin() {
  const email = process.argv[2];

  if (!email || !isAllowedEmailDomain(email)) {
    throw new Error(
      'Usage: node scripts/promote-admin.js employee@hbplus.fit'
    );
  }

  await connectToDatabase();

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOneAndUpdate(
    { email: normalizedEmail },
    { $set: { role: 'admin' } },
    { new: true, runValidators: true }
  );

  if (!user) {
    throw new Error(`No user found with email ${normalizedEmail}.`);
  }

  console.log(`Assigned trusted admin role to ${normalizedEmail}.`);
}

promoteAdmin()
  .catch((error) => {
    console.error(`Admin promotion failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
