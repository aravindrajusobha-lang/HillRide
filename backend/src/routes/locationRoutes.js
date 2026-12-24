import { timingSafeEqual } from 'node:crypto';
import { Router } from 'express';
import { ApiError } from '../middleware/errors.js';
import { secretHash, store } from '../services/store.js';

const router = Router();

function matchingShare(token) {
  const tokenHash = Buffer.from(secretHash(token), 'hex');
  return store.read((data) => data.shares.find((share) => {
    const expected = Buffer.from(share.tokenHash, 'hex');
    return tokenHash.length === expected.length && timingSafeEqual(tokenHash, expected);
  }));
}

router.get('/:shareToken', (req, res) => {
  const share = matchingShare(req.params.shareToken);
  if (!share || Date.parse(share.expiresAt) <= Date.now()) throw new ApiError(404, 'LOCATION_SHARE_NOT_FOUND', 'This location link is invalid or expired.');
  const booking = store.read((data) => data.bookings.find((item) => item.id === share.bookingId));
  if (!booking) throw new ApiError(404, 'BOOKING_NOT_FOUND', 'Booking was not found.');
  res.json({ data: { bookingId: booking.id, status: booking.status, pickup: booking.pickup, dropoff: booking.dropoff, location: booking.latestLocation, updatedAt: booking.latestLocation?.recordedAt || null } });
});

export function attachLocationSockets(io) {
  io.on('connection', (socket) => {
    socket.on('location:join', (payload, acknowledge = () => {}) => {
      const token = typeof payload?.shareToken === 'string' ? payload.shareToken : '';
      const share = token ? matchingShare(token) : null;
      if (!share || Date.parse(share.expiresAt) <= Date.now()) {
        acknowledge({ ok: false, code: 'LOCATION_SHARE_NOT_FOUND' });
        return;
      }
      socket.join(share.bookingId);
      const booking = store.read((data) => data.bookings.find((item) => item.id === share.bookingId));
      acknowledge({ ok: true, bookingId: share.bookingId, location: booking?.latestLocation || null });
    });
  });
}

export default router;
