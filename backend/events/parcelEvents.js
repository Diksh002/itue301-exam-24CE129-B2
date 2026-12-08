const EventEmitter = require('events');

class ParcelEventEmitter extends EventEmitter {}

// Export one shared singleton instance across the application
const parcelEvents = new ParcelEventEmitter();

module.exports = parcelEvents;
