const express = require('express');
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

router.get('/profile', authMiddleware, userController.getProfile);
router.get('/', authMiddleware, adminMiddleware, userController.listUsers);

module.exports = router;
