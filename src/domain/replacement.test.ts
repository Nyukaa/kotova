import { describe, expect, it } from 'vitest';
import { DISTRICTS, SEED_SHIFTS, WORKERS } from '../data/seed';
import type { Context, Shift, Worker } from '../types';
import { findReplacements } from './replacement';

const seedCtx = (absentWorkerIds: string[]): Context => ({
  workers: WORKERS,
  districts: DISTRICTS,
  shifts: SEED_SHIFTS.map((s) => ({ ...s })),
  absentWorkerIds,
});

const shiftOf = (ctx: Context, id: string): Shift => {
  const shift = ctx.shifts.find((s) => s.id === id);
  if (!shift) throw new Error(id);
  return shift;
};

describe('findReplacements, seed scenarios', () => {
  it('suggests Joonas and Elina for Mikko, closest first', () => {
    const ctx = seedCtx(['mikko']);
    const { candidates, rejected } = findReplacements(shiftOf(ctx, 's2'), ctx);

    expect(candidates.map((c) => c.workerId)).toEqual(['joonas', 'elina']);
    expect(candidates[0].extraTravelMin).toBeLessThan(candidates[1].extraTravelMin);
    expect(rejected.map((r) => [r.workerId, r.reason.type])).toEqual([
      ['aino', 'overlap'],
      ['sara', 'overlap'],
    ]);
  });

  it('finds nobody for Joonas and explains why for each worker', () => {
    const ctx = seedCtx(['joonas']);
    const { candidates, rejected } = findReplacements(shiftOf(ctx, 's4'), ctx);

    expect(candidates).toEqual([]);
    expect(rejected.map((r) => [r.workerId, r.reason.type])).toEqual([
      ['aino', 'weekly_limit'],
      ['mikko', 'weekly_limit'],
      ['sara', 'overlap'],
      ['elina', 'overlap'],
    ]);
  });

  it('rejects a worker who is also absent', () => {
    const ctx = seedCtx(['mikko', 'joonas']);
    const { candidates, rejected } = findReplacements(shiftOf(ctx, 's2'), ctx);

    expect(candidates.map((c) => c.workerId)).toEqual(['elina']);
    expect(rejected).toContainEqual({ workerId: 'joonas', reason: { type: 'absent' } });
  });
});

describe('findReplacements, rules', () => {
  const worker = (overrides: Partial<Worker> = {}): Worker => ({
    id: 'w1',
    name: 'Testi Työntekijä',
    hoursOtherDays: 0,
    maxWeeklyHours: 40,
    ...overrides,
  });

  const shift = (overrides: Partial<Shift> & Pick<Shift, 'id'>): Shift => ({
    customer: 'Asiakas',
    districtId: 'kamppi',
    start: 9 * 60,
    end: 13 * 60,
    originalWorkerId: 'sick',
    workerId: null,
    status: 'needs_cover',
    ...overrides,
  });

  const ctxFor = (workers: Worker[], shifts: Shift[]): Context => ({
    workers: [worker({ id: 'sick', name: 'Sairas' }), ...workers],
    districts: DISTRICTS,
    shifts,
    absentWorkerIds: ['sick'],
  });

  it('rejects when the gap between shifts is shorter than the trip', () => {
    // Vuosaari -> Pitäjänmäki takes far longer than 10 minutes.
    const own = shift({
      id: 'own',
      districtId: 'vuosaari',
      start: 9 * 60,
      end: 13 * 60 + 20,
      originalWorkerId: 'w1',
      workerId: 'w1',
      status: 'planned',
    });
    const target = shift({ id: 'target', districtId: 'pitajanmaki', start: 13 * 60 + 30, end: 17 * 60 });
    const ctx = ctxFor([worker()], [own, target]);

    const { candidates, rejected } = findReplacements(target, ctx);
    expect(candidates).toEqual([]);
    expect(rejected[0].reason).toMatchObject({ type: 'travel', gapMin: 10 });
  });

  it('accepts exactly the weekly limit but not above it', () => {
    const target = shift({ id: 'target' }); // 4 hours
    const atLimit = ctxFor([worker({ hoursOtherDays: 33.5, maxWeeklyHours: 37.5 })], [target]);
    const overLimit = ctxFor([worker({ hoursOtherDays: 33.6, maxWeeklyHours: 37.5 })], [target]);

    expect(findReplacements(target, atLimit).candidates).toHaveLength(1);
    expect(findReplacements(target, overLimit).candidates).toHaveLength(0);
  });

  it('prefers the worker whose day gets less extra driving', () => {
    const target = shift({ id: 'target', districtId: 'kamppi' });
    const near = shift({
      id: 'near',
      districtId: 'kallio',
      start: 15 * 60,
      end: 18 * 60,
      originalWorkerId: 'near',
      workerId: 'near',
      status: 'planned',
    });
    const far = shift({
      id: 'far',
      districtId: 'vuosaari',
      start: 15 * 60,
      end: 18 * 60,
      originalWorkerId: 'far',
      workerId: 'far',
      status: 'planned',
    });
    const ctx = ctxFor(
      [worker({ id: 'far', name: 'Far' }), worker({ id: 'near', name: 'Near' })],
      [target, near, far],
    );

    const { candidates } = findReplacements(target, ctx);
    expect(candidates.map((c) => c.workerId)).toEqual(['near', 'far']);
  });
});
