const NodeCache = require('node-cache');

const HUBS_CACHE_KEY = 'hubs:all';

// In-memory cache with 60-second TTL for hub listings
const hubCache = new NodeCache({
  stdTTL: 60,
  checkperiod: 120,
});

module.exports = {
  hubCache,
  HUBS_CACHE_KEY,
};
