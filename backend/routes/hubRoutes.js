const express = require('express');
const { getHubs, updateHubStatus } = require('../controllers/hubController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

// Public/authenticated hub listing (cached via node-cache with 60s TTL)
router.get('/', getHubs);

// Agent/Admin only: toggle or update hub operational status (invalidates cache)
router.patch('/:id', authGuard, authorize('agent', 'admin'), updateHubStatus);

module.exports = router;
