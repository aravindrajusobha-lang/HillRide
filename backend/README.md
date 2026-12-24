# HillRide API

Standalone Express and Socket.IO backend for bike bookings. It stores prototype data in `backend/data/hillride.json` and serves JSON routes under `/api`.

## Run

```sh
cd backend
npm install
cp .env.example .env
npm run dev
```

Set `UPI_VPA` and `UPI_PAYEE_NAME` in `.env` to enable UPI QR creation. Without a configured VPA, `GET /api/payments/options` reports UPI as disabled. The frontend dev server can use the default CORS origins on port 5173.

## API paths

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check API status |
| POST | `/api/bookings` | Create a ride booking; returns a booking key and driver location key once |
| GET | `/api/bookings/:bookingId` | Read a booking with `x-booking-key` |
| POST | `/api/bookings/:bookingId/cancel` | Cancel with `x-booking-key`; free for the first 180 seconds after server booking time |
| POST | `/api/bookings/:bookingId/start` | Driver starts the ride with `x-driver-location-key` |
| POST | `/api/bookings/:bookingId/complete` | Driver completes the ride with `x-driver-location-key` |
| POST | `/api/bookings/:bookingId/location-shares` | Create a 12-hour share token with `x-booking-key` |
| POST | `/api/bookings/:bookingId/location` | Post driver coordinates with `x-driver-location-key`; broadcasts `location:update` to Socket.IO viewers |
| GET | `/api/location-shares/:shareToken` | Read the shared ride status and most recent coordinates |
| Socket.IO | `location:join` | Join live updates with `{ "shareToken": "..." }` |
| GET | `/api/routes/directions?fromLat=...&fromLon=...&toLat=...&toLon=...` | Return road route geometry, distance, duration, and steps |
| GET | `/api/payments/options` | List available payment methods |
| POST | `/api/payments/bookings/:bookingId/cash` | Select pay-at-pickup with `x-booking-key` |
| POST | `/api/payments/bookings/:bookingId/qr` | Create a pending UPI payment and QR with `x-booking-key` |
| GET | `/api/payments/:paymentId` | Read payment status |

Booking creation example:

```json
{
  "bikeId": "bike-123",
  "customerName": "Rider Name",
  "customerPhone": "+91 9000000000",
  "pickup": { "lat": 17.72, "lon": 82.82, "label": "Pickup point" },
  "dropoff": { "lat": 17.73, "lon": 82.84, "label": "Destination" },
  "farePaise": 25000
}
```

Use the returned `access.bookingKey` in the `x-booking-key` header and `access.driverLocationKey` in the `x-driver-location-key` header. Keep these keys private.

## Integration notes

- Directions use OSRM's driving profile by default. Set `ROUTING_BASE_URL` to a compatible router if the deployment needs a different provider or service agreement.
- The QR encodes a UPI payment request for the configured payee and booking amount. This backend does not mark a payment paid from a client request; connect and verify a payment-provider webhook before relying on payment status.
- Location updates are accepted while a ride is booked or in progress. Sharing tokens expire after 12 hours.
- A cancellation request after the free three-minute window returns `FREE_CANCELLATION_EXPIRED`; a paid cancellation-fee policy has not been supplied, so the backend does not invent one.
- The JSON store is for a single-process prototype. Use a transactional database and authenticated rider/driver accounts before production deployment.
