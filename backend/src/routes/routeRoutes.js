import { Router } from 'express';
import { ApiError } from '../middleware/errors.js';

const router = Router();

function readCoordinate(value, name, min, max) {
  const number = Number(value);
  if (value === undefined || !Number.isFinite(number) || number < min || number > max) {
    throw new ApiError(400, 'INVALID_COORDINATES', `${name} must be a valid coordinate from ${min} to ${max}.`);
  }
  return number;
}

router.get('/directions', async (req, res) => {
  const fromLat = readCoordinate(req.query.fromLat, 'fromLat', -90, 90);
  const fromLon = readCoordinate(req.query.fromLon, 'fromLon', -180, 180);
  const toLat = readCoordinate(req.query.toLat, 'toLat', -90, 90);
  const toLon = readCoordinate(req.query.toLon, 'toLon', -180, 180);
  const baseUrl = (process.env.ROUTING_BASE_URL || 'https://router.project-osrm.org').replace(/\/$/, '');
  const routeUrl = `${baseUrl}/route/v1/driving/${fromLon},${fromLat};${toLon},${toLat}?overview=full&geometries=geojson&steps=true`;

  let response;
  try {
    response = await fetch(routeUrl, { headers: { 'User-Agent': 'HillRide/1.0 route-directions' }, signal: AbortSignal.timeout(10_000) });
  } catch {
    throw new ApiError(502, 'ROUTING_SERVICE_UNAVAILABLE', 'Directions are temporarily unavailable. Try again shortly.');
  }
  if (!response.ok) throw new ApiError(502, 'ROUTING_SERVICE_ERROR', 'The directions service returned an error.');
  const result = await response.json();
  if (result.code !== 'Ok' || !result.routes?.[0]) throw new ApiError(404, 'ROUTE_NOT_FOUND', 'No drivable route was found for these coordinates.');

  const route = result.routes[0];
  const steps = (route.legs || []).flatMap((leg) => leg.steps || []).map((step) => ({
    instruction: [step.maneuver?.type, step.maneuver?.modifier, step.name].filter(Boolean).join(' '),
    distanceMeters: step.distance,
    durationSeconds: step.duration,
    location: step.maneuver?.location ? { lon: step.maneuver.location[0], lat: step.maneuver.location[1] } : null,
  }));
  res.json({ data: { distanceMeters: route.distance, durationSeconds: route.duration, geometry: route.geometry, steps, provider: 'OSRM' } });
});

export default router;
