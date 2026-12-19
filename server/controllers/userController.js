const toUserResponse = require('../utils/userResponse');
const User = require('../models/User');

function getProfile(req, res) {
  return res.status(200).json({ user: toUserResponse(req.user) });
}

async function listUsers(req, res) {
  const users = await User.find({})
    .select('name email profilePicture role createdAt updatedAt')
    .sort({ createdAt: -1 })
    .limit(500);

  return res.status(200).json({
    users: users.map(toUserResponse)
  });
}

module.exports = { getProfile, listUsers };
