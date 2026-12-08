const Hub = require('../models/Hub');
const { hubCache, HUBS_CACHE_KEY } = require('../config/cache');

// GET /api/v1/hubs
const getHubs = async (req, res, next) => {
  try {
    const cachedHubs = hubCache.get(HUBS_CACHE_KEY);

    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        source: 'cache',
        count: cachedHubs.length,
        hubs: cachedHubs,
      });
    }

    const hubs = await Hub.find().sort({ name: 1 }).lean();
    hubCache.set(HUBS_CACHE_KEY, hubs);

    res.set('X-Cache', 'MISS');
    return res.status(200).json({
      success: true,
      source: 'database',
      count: hubs.length,
      hubs,
    });
  } catch (err) {
    return next(err);
  }
};

// PATCH /api/v1/hubs/:id
const updateHubStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const hub = await Hub.findById(id);

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found.',
      });
    }

    const body = req.body || {};

    if (typeof body.isOperational === 'boolean') {
      hub.isOperational = body.isOperational;
    } else if (body.isOperational !== undefined) {
      return res.status(400).json({
        success: false,
        message: 'isOperational must be a boolean value.',
      });
    } else {
      hub.isOperational = !hub.isOperational;
    }

    await hub.save();

    // Invalidate hubs:all cache so the next GET /api/v1/hubs returns X-Cache: MISS
    hubCache.del(HUBS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      message: `Hub "${hub.name}" is now ${hub.isOperational ? 'operational' : 'non-operational'}.`,
      hub,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getHubs,
  updateHubStatus,
};
