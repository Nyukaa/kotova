import { describe, expect, it } from 'vitest';
import { DISTRICTS } from '../data/seed';
import { distanceKm, travelMinutes } from './geo';

const district = (id: string) => {
  const d = DISTRICTS.find((x) => x.id === id);
  if (!d) throw new Error(id);
  return d;
};

describe('geo', () => {
  it('distance between a point and itself is zero', () => {
    expect(distanceKm(district('kamppi'), district('kamppi'))).toBe(0);
  });

  it('is symmetric', () => {
    const a = district('tapiola');
    const b = district('vuosaari');
    expect(travelMinutes(a, b)).toBe(travelMinutes(b, a));
  });

  it('has a fixed minimum even within one district', () => {
    expect(travelMinutes(district('kallio'), district('kallio'))).toBe(8);
  });

  it('gives longer trips for districts further apart', () => {
    const kamppi = district('kamppi');
    expect(travelMinutes(kamppi, district('kallio'))).toBeLessThan(
      travelMinutes(kamppi, district('vuosaari')),
    );
  });
});
