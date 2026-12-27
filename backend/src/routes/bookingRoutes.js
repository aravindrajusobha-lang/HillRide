import { timingSafeEqual } from 'node:crypto';
import { Router } from 'express';
import { ApiError } from '../middleware/errors.js';
import { newId, newSecret, secretHash, store } from '../services/store.js';

const router = Router();
const FREE_CANCEL_MS = 5 * 60 * 1000;
const SHARE_TTL_MS = 12 * 60 * 60 * 1000;

function equalHash(candidate, expectedHash) {
  if (!candidate || !expectedHash) return false;
  const actual = Buffer.from(secretHash(candidate), 'hex');
  const expected = Buffer.from(expectedHash, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function coordinates(value, field) {
  if (!value || typeof value !== 'object') throw new ApiError(400, 'INVALID_LOCATION', `${field} must include latitude and longitude.`);
  const lat = Number(value.lat);
  const lon = Number(value.lon);
  if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lon) || lon < -180 || lon > 180) {
    throw new ApiError(400, 'INVALID_LOCATION', `${field} coordinates are out of range.`);
  }
  return { lat, lon, label: String(value.label || '').trim().slice(0, 160) };
}

function publicBooking(booking) {
  const { manageKeyHash, driverKeyHash, customerPhone, ...safeBooking } = booking;
  return safeBooking;
}

function findBooking(bookingId) {
  const booking = store.read((data) => data.bookings.find((item) => item.id === bookingId));
  if (!booking) throw new ApiError(404, 'BOOKING_NOT_FOUND', 'Booking was not found.');
  return booking;
}

function requireBookingKey(req, booking, keyField = 'manageKeyHash', header = 'x-booking-key') {
  if (!equalHash(req.get(header), booking[keyField])) {
    throw new ApiError(403, 'BOOKING_ACCESS_DENIED', 'A valid booking access key is required.');
  }
}

router.post('/', async (req, res) => {
  const { bikeId, customerName, customerPhone, pickup, dropoff, farePaise } = req.body || {};
  if (!String(bikeId || '').trim() || !String(customerName || '').trim() || !String(customerPhone || '').trim()) {
    throw new ApiError(400, 'BOOKING_FIELDS_REQUIRED', 'bikeId, customerName, and customerPhone are required.');
  }
  const fare = Number(farePaise);
  if (!Number.isSafeInteger(fare) || fare < 1 || fare > 100_000_000) {
    throw new ApiError(400, 'INVALID_FARE', 'farePaise must be a positive integer amount in paise.');
  }

  const now = new Date();
  const manageKey = newSecret();
  const driverKey = newSecret();
  const booking = {
    id: newId('ride'),
    bikeId: String(bikeId).trim().slice(0, 100),
    customerName: String(customerName).trim().slice(0, 100),
    customerPhone: String(customerPhone).trim().slice(0, 30),
    pickup: coordinates(pickup, 'pickup'),
    dropoff: coordinates(dropoff, 'dropoff'),
    farePaise: fare,
    currency: 'INR',
    status: 'booked',
    paymentId: null,
    latestLocation: null,
    createdAt: now.toISOString(),
    freeCancellationUntil: new Date(now.getTime() + FREE_CANCEL_MS).toISOString(),
    cancelledAt: null,
    cancellationFeePaise: null,
    manageKeyHash: secretHash(manageKey),
    driverKeyHash: secretHash(driverKey),
  };

  await store.mutate((data) => { data.bookings.push(booking); return booking.id; });
  res.status(201).json({
    data: {
      booking: publicBooking(booking),
      access: { bookingKey: manageKey, driverLocationKey: driverKey },
    },
  });
});

router.get('/:bookingId', (req, res) => {
  const booking = findBooking(req.params.bookingId);
  requireBookingKey(req, booking);
  res.json({ data: { booking: publicBooking(booking) } });
});

router.post('/:bookingId/start', async (req, res) => {
  const booking = findBooking(req.params.bookingId);
  requireBookingKey(req, booking, 'driverKeyHash', 'x-driver-location-key');
  if (booking.status !== 'booked') throw new ApiError(409, 'BOOKING_NOT_STARTABLE', 'Only a booked ride can be started.');
  const updated = await store.mutate((data) => {
    const current = data.bookings.find((item) => item.id === booking.id);
    current.status = 'in_progress';
    current.startedAt = new Date().toISOString();
    return current;
  });
  res.json({ data: { booking: publicBooking(updated) } });
});

router.post('/:bookingId/complete', async (req, res) => {
  const booking = findBooking(req.params.bookingId);
  requireBookingKey(req, booking, 'driverKeyHash', 'x-driver-location-key');
  if (booking.status !== 'in_progress') throw new ApiError(409, 'BOOKING_NOT_COMPLETABLE', 'Only an in-progress ride can be completed.');
  const updated = await store.mutate((data) => {
    const current = data.bookings.find((item) => item.id === booking.id);
    current.status = 'completed';
    current.completedAt = new Date().toISOString();
    return current;
  });
  res.json({ data: { booking: publicBooking(updated) } });
});

router.post('/:bookingId/cancel', async (req, res) => {
  const booking = findBooking(req.params.bookingId);
  requireBookingKey(req, booking);
  if (booking.status === 'cancelled') return res.json({ data: { booking: publicBooking(booking), freeCancellation: booking.cancellationFeePaise === 0 } });
  if (booking.status !== 'booked') throw new ApiError(409, 'BOOKING_NOT_CANCELLABLE', `A ${booking.status} ride cannot be cancelled.`);
  const now = new Date();
  if (now.getTime() > Date.parse(booking.freeCancellationUntil)) {
    throw new ApiError(409, 'FREE_CANCELLATION_EXPIRED', 'The free cancellation window ended three minutes after booking.');
  }
  const updated = await store.mutate((data) => {
    const current = data.bookings.find((item) => item.id === booking.id);
    current.status = 'cancelled';
    current.cancelledAt = now.toISOString();
    current.cancellationFeePaise = 0;
    return current;
  });
  res.json({ data: { booking: publicBooking(updated), freeCancellation: true, cancellationFeePaise: 0 } });
});

router.post('/:bookingId/location-shares', async (req, res) => {
  const booking = findBooking(req.params.bookingId);
  requireBookingKey(req, booking);
  if (!['booked', 'in_progress'].includes(booking.status)) throw new ApiError(409, 'BOOKING_NOT_ACTIVE', 'Location sharing is available for an active ride.');
  const shareToken = newSecret();
  const expiresAt = new Date(Date.now() + SHARE_TTL_MS).toISOString();
  await store.mutate((data) => {
    data.shares.push({ id: newId('share'), bookingId: booking.id, tokenHash: secretHash(shareToken), expiresAt, createdAt: new Date().toISOString() });
    return true;
  });
  res.status(201).json({ data: { shareToken, sharePath: `/api/location-shares/${shareToken}`, socketEvent: 'location:join', expiresAt } });
});

router.post('/:bookingId/location', async (req, res) => {
  const booking = findBooking(req.params.bookingId);
  requireBookingKey(req, booking, 'driverKeyHash', 'x-driver-location-key');
  if (!['booked', 'in_progress'].includes(booking.status)) throw new ApiError(409, 'BOOKING_NOT_ACTIVE', 'Location updates are accepted for an active ride.');
  const point = coordinates(req.body, 'location');
  const accuracyMeters = req.body?.accuracyMeters == null ? null : Number(req.body.accuracyMeters);
  if (accuracyMeters !== null && (!Number.isFinite(accuracyMeters) || accuracyMeters < 0 || accuracyMeters > 100_000)) {
    throw new ApiError(400, 'INVALID_ACCURACY', 'accuracyMeters must be between 0 and 100000.');
  }
  const location = { ...point, accuracyMeters, recordedAt: new Date().toISOString() };
  const updated = await store.mutate((data) => {
    const current = data.bookings.find((item) => item.id === booking.id);
    current.latestLocation = location;
    return current;
  });
  req.app.get('io').to(booking.id).emit('location:update', { bookingId: booking.id, location });
  res.json({ data: { location, bookingId: updated.id } });
});

export default router;
