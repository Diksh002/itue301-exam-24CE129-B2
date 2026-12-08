const dotenv = require('dotenv');
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');
const Parcel = require('./models/Parcel');

dotenv.config();

const DEFAULT_HUBS = [
  {
    name: 'Mumbai Central Logistics Hub',
    city: 'Mumbai',
    pincode: '400001',
    isOperational: true,
  },
  {
    name: 'Delhi NCR Express Gateway',
    city: 'New Delhi',
    pincode: '110001',
    isOperational: true,
  },
  {
    name: 'Bengaluru Tech Corridor Hub',
    city: 'Bengaluru',
    pincode: '560001',
    isOperational: true,
  },
  {
    name: 'Ahmedabad West Relay Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: false, // Seeded as non-operational per specification
  },
];

const ensureDefaultHubs = async () => {
  const existingCount = await Hub.countDocuments();
  if (existingCount === 0) {
    await Hub.insertMany(DEFAULT_HUBS);
    console.log(`[SEED] Inserted ${DEFAULT_HUBS.length} default hubs (including 1 non-operational hub).`);
    return true;
  }
  return false;
};

const runSeed = async () => {
  try {
    await connectDB();

    // Seed hubs idempotently
    for (const hubData of DEFAULT_HUBS) {
      await Hub.updateOne(
        { name: hubData.name },
        { $setOnInsert: hubData },
        { upsert: true }
      );
    }
    console.log('[SEED] Hubs verified/seeded successfully.');

    // Seed demo customer account
    const customerEmail = 'customer@swiftparcel.com';
    let demoCustomer = await Customer.findOne({ email: customerEmail });
    if (!demoCustomer) {
      const hashedPassword = await bcrypt.hash('Customer@123', 10);
      demoCustomer = await Customer.create({
        name: 'Aarav Sharma',
        email: customerEmail,
        password: hashedPassword,
        phone: '+91 9876543210',
        role: 'customer',
      });
      console.log(`[SEED] Demo customer created: ${customerEmail} / Customer@123`);
    } else {
      console.log(`[SEED] Demo customer already exists: ${customerEmail}`);
    }

    // Seed demo agent account
    const agentEmail = 'agent@swiftparcel.com';
    const existingAgent = await Customer.findOne({ email: agentEmail });
    if (!existingAgent) {
      const hashedPassword = await bcrypt.hash('Agent@123', 10);
      await Customer.create({
        name: 'Priya Patel',
        email: agentEmail,
        password: hashedPassword,
        phone: '+91 9820011223',
        role: 'agent',
      });
      console.log(`[SEED] Demo agent created: ${agentEmail} / Agent@123`);
    } else {
      console.log(`[SEED] Demo agent already exists: ${agentEmail}`);
    }

    // Ensure Parcel indexes and seed an initial sample parcel if collection is empty
    await Parcel.syncIndexes();
    const parcelCount = await Parcel.countDocuments();
    if (parcelCount === 0 && demoCustomer) {
      const mumbaiHub = await Hub.findOne({ isOperational: true });
      if (mumbaiHub) {
        await Parcel.create({
          trackingId: `SP${Date.now()}1001`,
          customerId: demoCustomer._id,
          originHubId: mumbaiHub._id,
          destinationCity: 'Pune',
          weightKg: 2.5,
          serviceType: 'express',
          charge: 150,
          status: 'booked',
        });
        console.log('[SEED] Initial sample parcel created for demo customer.');
      }
    }

    console.log('[SEED] Seeding complete.');
    process.exit(0);
  } catch (err) {
    console.error('[SEED] Failed:', err.message);
    process.exit(1);
  }
};

if (require.main === module) {
  runSeed();
}

module.exports = {
  DEFAULT_HUBS,
  ensureDefaultHubs,
};
