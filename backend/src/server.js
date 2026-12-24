import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import { errorHandler, ApiError } from './middleware/errors.js';
import bookingRoutes from './routes/bookingRoutes.js';
import locationRoutes, { attachLocationSockets } from './routes/locationRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import routeRoutes from './routes/routeRoutes.js';
import { initializeStore } from './services/store.js';

const app = express();
const server = createServer(app);
const allowedOrigins = (process.env.CLIENT_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',').map((origin) => origin.trim()).filter(Boolean);
const io = new Server(server, { cors: { origin: allowedOrigins, methods: ['GET', 'POST'] } });
app.set('io', io);

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '16kb' }));
app.use((req, _res, next) => {
  if (req.path.startsWith('/api/') && !['GET', 'POST', 'OPTIONS'].includes(req.method)) {
    return next(new ApiError(405, 'METHOD_NOT_ALLOWED', 'This API route does not support that method.'));
  }
  next();
});

app.get('/api/health', (_req, res) => res.json({ data: { status: 'ok', service: 'HillRide API' } }));
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/routes', routeRoutes);
app.use('/api/location-shares', locationRoutes);
app.use('/api', (_req, _res, next) => next(new ApiError(404, 'API_ROUTE_NOT_FOUND', 'API route was not found.')));
app.use(errorHandler);
attachLocationSockets(io);

const port = Number(process.env.PORT || 5000);
await initializeStore();
server.listen(port, () => console.info(`HillRide API listening on http://localhost:${port}`));

function shutdown() {
  io.close(() => server.close(() => process.exit(0)));
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
