const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const { notFoundHandler, globalErrorHandler } = require('./middleware/errorHandler');
const registerNotificationListeners = require('./listeners/notificationListener');
const { ensureDefaultHubs } = require('./seed');

const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');

const app = express();

// 1. Request Logger (first in pipeline to time every request via res.on('finish'))
app.use(requestLogger);

// CORS configuration (expose X-Cache header so frontend/tools can inspect cache HIT/MISS)
app.use(
  cors({
    origin: true,
    credentials: true,
    exposedHeaders: ['X-Cache'],
  })
);

// 2. JSON Body Parser
app.use(express.json());

// Health check route
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'SwiftParcel API',
    timestamp: new Date().toISOString(),
  });
});

// 3. API Routers
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

// 4. 404 Not Found Handler
app.use(notFoundHandler);

// 5. Global Error Handler
app.use(globalErrorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not defined in environment variables');
    }

    await connectDB();
    await ensureDefaultHubs();

    // Register asynchronous EventEmitter listeners once at startup
    registerNotificationListeners();

    app.listen(PORT, () => {
      console.log(`[SERVER] SwiftParcel backend listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('[SERVER] Startup failed:', err.message);
    process.exit(1);
  }
};

startServer();
