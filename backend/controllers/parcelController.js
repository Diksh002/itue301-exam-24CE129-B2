const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const parcelEvents = require('../events/parcelEvents');

const NEXT_STATUS_MAP = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

const calculateCharge = (weightKg, serviceType) => {
  const baseCharge = 50 + 20 * weightKg;
  const finalCharge = serviceType === 'express' ? baseCharge * 1.5 : baseCharge;
  return Math.round(finalCharge);
};

const generateTrackingId = () => {
  const timestamp = Date.now();
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `SP${timestamp}${randomDigits}`;
};

// POST /api/v1/parcels
const bookParcel = async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    if (!originHubId) {
      return res.status(400).json({
        success: false,
        message: 'originHubId is required.',
      });
    }

    // 1. Verify origin hub exists
    const originHub = await Hub.findById(originHubId);
    if (!originHub) {
      return res.status(404).json({
        success: false,
        message: 'Selected origin hub does not exist.',
      });
    }

    // 2. Verify hub is operational
    if (!originHub.isOperational) {
      return res.status(400).json({
        success: false,
        message: `Origin hub "${originHub.name}" is currently not operational.`,
      });
    }

    // 3 & 4. Always calculate charge on server and ignore any client-supplied charge
    const charge = calculateCharge(weightKg, serviceType);

    // 5. Generate a unique tracking ID
    const trackingId = generateTrackingId();

    // 6. Save parcel in MongoDB
    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId: originHub._id,
      destinationCity,
      weightKg,
      serviceType,
      charge,
      status: 'booked',
    });

    await parcel.populate('originHubId', 'name city');

    // Fetch customer email for asynchronous notification event
    const customer = await Customer.findById(req.user.id).select('email').lean();

    // Emit parcel-booked event without blocking the HTTP 201 response
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: customer ? customer.email : 'customer@swiftparcel.local',
    });

    // 7. Return HTTP 201 immediately
    return res.status(201).json({
      success: true,
      message: 'Parcel booked successfully.',
      parcel,
    });
  } catch (err) {
    return next(err);
  }
};

// GET /api/v1/parcels/my
const getMyParcels = async (req, res, next) => {
  try {
    const query = { customerId: req.user.id };

    if (req.query.status && req.query.status !== 'all') {
      query.status = req.query.status;
    }

    const parcels = await Parcel.find(query)
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city')
      .lean();

    return res.status(200).json({
      success: true,
      count: parcels.length,
      parcels,
    });
  } catch (err) {
    return next(err);
  }
};

// GET /api/v1/parcels (Agent/Admin overview for parcel management)
const getAllParcels = async (req, res, next) => {
  try {
    const query = {};
    if (req.query.status && req.query.status !== 'all') {
      query.status = req.query.status;
    }

    const parcels = await Parcel.find(query)
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city')
      .populate('customerId', 'name email phone')
      .lean();

    return res.status(200).json({
      success: true,
      count: parcels.length,
      parcels,
    });
  } catch (err) {
    return next(err);
  }
};

// PATCH /api/v1/parcels/:id/cancel
const cancelParcel = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    // Only parcel owner can cancel
    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only cancel your own parcels.',
      });
    }

    // Only booked parcels can be cancelled
    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel a parcel with status "${parcel.status}". Only booked parcels can be cancelled.`,
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();
    await parcel.populate('originHubId', 'name city');

    return res.status(200).json({
      success: true,
      message: `Parcel ${parcel.trackingId} has been cancelled.`,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
};

// PATCH /api/v1/parcels/:id/status
const updateParcelStatus = async (req, res, next) => {
  try {
    const { status: requestedStatus } = req.body || {};

    if (!requestedStatus || typeof requestedStatus !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Target status is required.',
      });
    }

    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    const expectedNextStatus = NEXT_STATUS_MAP[parcel.status];

    if (!expectedNextStatus) {
      return res.status(400).json({
        success: false,
        message: `Parcel with status "${parcel.status}" cannot be progressed further.`,
      });
    }

    if (requestedStatus !== expectedNextStatus) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from "${parcel.status}" to "${requestedStatus}". Next allowed status is "${expectedNextStatus}".`,
      });
    }

    parcel.status = requestedStatus;
    await parcel.save();
    await parcel.populate('originHubId', 'name city');
    await parcel.populate('customerId', 'name email phone');

    return res.status(200).json({
      success: true,
      message: `Parcel ${parcel.trackingId} status updated to "${parcel.status}".`,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  bookParcel,
  getMyParcels,
  getAllParcels,
  cancelParcel,
  updateParcelStatus,
};
