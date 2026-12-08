const express = require('express');
const {
  bookParcel,
  getMyParcels,
  getAllParcels,
  cancelParcel,
  updateParcelStatus,
} = require('../controllers/parcelController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');

const router = express.Router();

// Customer: Book a new parcel (validateParcel runs before DB operations)
router.post('/', authGuard, validateParcel, bookParcel);

// Customer: Get logged-in customer's parcels (newest first, populated with origin hub)
router.get('/my', authGuard, getMyParcels);

// Agent/Admin: View all parcels for dispatch and status management
router.get('/', authGuard, authorize('agent', 'admin'), getAllParcels);

// Customer (owner only): Cancel a booked parcel
router.patch('/:id/cancel', authGuard, cancelParcel);

// Agent/Admin: Progress parcel status forward one step at a time
router.patch('/:id/status', authGuard, authorize('agent', 'admin'), updateParcelStatus);

module.exports = router;
