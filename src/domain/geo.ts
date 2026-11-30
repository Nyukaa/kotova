import type { District } from '../types';

const EARTH_RADIUS_KM = 6371;
/** Fixed part of every trip: parking, walking, getting in. */
const BASE_MINUTES = 8;
/** Rough city average: about 24 km/h door to door. */
const MINUTES_PER_KM = 2.5;

type Point = Pick<District, 'lat' | 'lng'>;

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** Great-circle distance (haversine formula). */
export function distanceKm(a: Point, b: Point): number {
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(a.lat)) * Math.cos(toRadians(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

/**
 * Estimated travel time between two districts in minutes.
 * An estimate from coordinates, not a real route. In production this would
 * be replaced by a routing API.
 */
export function travelMinutes(a: Point, b: Point): number {
  return Math.round(BASE_MINUTES + MINUTES_PER_KM * distanceKm(a, b));
}
