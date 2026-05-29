const express = require('express');
const router = express.Router();
const storeController = require('../controllers/storeController');
const ownerController = require('../controllers/ownerController');
const { authenticate, authorize } = require('../middleware/auth');

// Normal user - browse & rate stores
router.get('/', authenticate, storeController.getStores);
router.post('/rate', authenticate, authorize('user'), storeController.submitRating);

// Store owner dashboard
router.get('/my-store', authenticate, authorize('store_owner'), ownerController.getMyStoreDashboard);

module.exports = router;
