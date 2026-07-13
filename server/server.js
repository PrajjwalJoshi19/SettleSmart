require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const groupRoutes = require('./routes/groupRoutes');
const expenseRoutes = require('./routes/expenseRoutes');
const errorHandler = require('./middleware/errorHandler');
const { initSocketHandler } = require('./socket/socketHandler');

// Load notification service so its listeners register on startup
require('./services/notificationService');

const app = express();
const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/v1/health', (req, res) =>
  res.status(200).json({
    success: true,
    data: {
      status: 'SettleSmart API running',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV,
    },
  })
);

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/groups', groupRoutes);
app.use('/api/v1/expenses', expenseRoutes);

// ─── 404 Handler ─────────────────────────────────────────────────────────────
// Must have 3 params (NOT err, req, res) so Express does NOT treat it as an error handler.
// It only fires when no route matched AND no error was thrown.
app.use((req, res, next) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found.` });
});

// ─── Error Handler ────────────────────────────────────────────────────────────
// Must be LAST and have exactly 4 params (err, req, res, next) so Express
// recognises it as an error-handling middleware and routes next(err) calls here.
app.use(errorHandler);

// ─── Socket.IO ───────────────────────────────────────────────────────────────
initSocketHandler(io);

// ─── Bootstrap ───────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  httpServer.listen(PORT, () => {
    console.log(`SettleSmart API running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV}`);
  });
};

start();
