import { timingSafeEqual } from 'node:crypto';
import { Router } from 'express';
import QRCode from 'qrcode';
import { ApiError } from '../middleware/errors.js';
import { secretHash, newId, store } from '../services/store.js';

const router = Router();
const paymentOptions = () => [
  { id: 'upi_qr', label: 'UPI QR', enabled: Boolean(process.env.UPI_VPA) },
  { id: 'cash', label: 'Pay at pickup', enabled: true },
];

router.get('/options', (_req, res) => res.json({ data: { options: paymentOptions() } }));

router.post('/bookings/:bookingId/cash', async (req, res) => {
  const booking = store.read((data) => data.bookings.find((item) => item.id === req.params.bookingId));
  if (!booking) throw new ApiError(404, 'BOOKING_NOT_FOUND', 'Booking was not found.');
  const bookingKey = req.get('x-booking-key');
  const actualKeyHash = bookingKey ? Buffer.from(secretHash(bookingKey), 'hex') : Buffer.alloc(0);
  const expectedKeyHash = Buffer.from(booking.manageKeyHash, 'hex');
  if (actualKeyHash.length !== expectedKeyHash.length || !timingSafeEqual(actualKeyHash, expectedKeyHash)) {
    throw new ApiError(403, 'BOOKING_ACCESS_DENIED', 'A valid booking access key is required.');
  }
  if (booking.status !== 'booked') throw new ApiError(409, 'BOOKING_NOT_PAYABLE', 'Payment is unavailable for this booking.');
  const payment = {
    id: newId('pay'), bookingId: booking.id, method: 'cash', amountPaise: booking.farePaise,
    currency: 'INR', status: 'pending_collection', createdAt: new Date().toISOString(),
  };
  await store.mutate((data) => {
    data.payments.push(payment);
    const currentBooking = data.bookings.find((item) => item.id === booking.id);
    currentBooking.paymentId = payment.id;
    return payment.id;
  });
  res.status(201).json({ data: { payment } });
});

router.post('/bookings/:bookingId/qr', async (req, res) => {
  const booking = store.read((data) => data.bookings.find((item) => item.id === req.params.bookingId));
  if (!booking) throw new ApiError(404, 'BOOKING_NOT_FOUND', 'Booking was not found.');
  const bookingKey = req.get('x-booking-key');
  const actualKeyHash = bookingKey ? Buffer.from(secretHash(bookingKey), 'hex') : Buffer.alloc(0);
  const expectedKeyHash = Buffer.from(booking.manageKeyHash, 'hex');
  if (actualKeyHash.length !== expectedKeyHash.length || !timingSafeEqual(actualKeyHash, expectedKeyHash)) {
    throw new ApiError(403, 'BOOKING_ACCESS_DENIED', 'A valid booking access key is required.');
  }
  if (booking.status !== 'booked') throw new ApiError(409, 'BOOKING_NOT_PAYABLE', 'Payment is unavailable for this booking.');
  if (!process.env.UPI_VPA) throw new ApiError(503, 'UPI_NOT_CONFIGURED', 'Set UPI_VPA in backend/.env to enable UPI QR payments.');

  const paymentId = newId('pay');
  const transactionRef = `HR${paymentId.replace(/[^a-zA-Z0-9]/g, '').slice(-20)}`;
  const params = new URLSearchParams({
    pa: process.env.UPI_VPA,
    pn: process.env.UPI_PAYEE_NAME || 'HillRide',
    tr: transactionRef,
    tn: `HillRide booking ${booking.id}`,
    am: (booking.farePaise / 100).toFixed(2),
    cu: 'INR',
  });
  const upiUri = `upi://pay?${params.toString()}`;
  const qrDataUrl = await QRCode.toDataURL(upiUri, { errorCorrectionLevel: 'M', margin: 2, width: 320 });
  const createdAt = new Date();
  const payment = {
    id: paymentId,
    bookingId: booking.id,
    method: 'upi_qr',
    amountPaise: booking.farePaise,
    currency: 'INR',
    status: 'pending',
    transactionRef,
    createdAt: createdAt.toISOString(),
    expiresAt: new Date(createdAt.getTime() + 10 * 60 * 1000).toISOString(),
  };
  await store.mutate((data) => {
    data.payments.push(payment);
    const currentBooking = data.bookings.find((item) => item.id === booking.id);
    currentBooking.paymentId = paymentId;
    return paymentId;
  });
  res.status(201).json({ data: { payment, qrDataUrl, upiUri } });
});

router.get('/:paymentId', (req, res) => {
  const payment = store.read((data) => data.payments.find((item) => item.id === req.params.paymentId));
  if (!payment) throw new ApiError(404, 'PAYMENT_NOT_FOUND', 'Payment was not found.');
  res.json({ data: { payment } });
});

export default router;
