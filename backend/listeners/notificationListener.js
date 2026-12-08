const parcelEvents = require('../events/parcelEvents');

let isRegistered = false;

const simulateSmsNotification = (delayMs = 2000) =>
  new Promise((resolve) => setTimeout(resolve, delayMs));

const registerNotificationListeners = () => {
  if (isRegistered) {
    return;
  }

  parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, customerEmail }) => {
    try {
      const startTs = new Date().toISOString();
      console.log(
        `[NOTIFY] start [${startTs}] Tracking: ${trackingId} | Destination: ${destinationCity} | Email: ${customerEmail}`
      );

      // Simulate asynchronous SMS/email gateway dispatch (2-second delay)
      await simulateSmsNotification(2000);

      const doneTs = new Date().toISOString();
      console.log(
        `[NOTIFY] done  [${doneTs}] Tracking: ${trackingId} | SMS confirmation dispatched to ${customerEmail}`
      );
    } catch (err) {
      console.error(`[NOTIFY] error [${new Date().toISOString()}] Failed for ${trackingId}:`, err);
    }
  });

  isRegistered = true;
  console.log('[EVENTS] Notification listener registered for "parcel-booked"');
};

module.exports = registerNotificationListeners;
