import { describe, expect, it } from 'vitest';
import { initialState, reducer } from './state';

const statusOf = (state: ReturnType<typeof initialState>, id: string) =>
  state.shifts.find((s) => s.id === id)?.status;

describe('reducer', () => {
  it('marks the absent worker’s shifts as needing cover and selects the first', () => {
    const next = reducer(initialState(), { type: 'reportAbsence', workerId: 'mikko' });

    expect(statusOf(next, 's2')).toBe('needs_cover');
    expect(next.shifts.find((s) => s.id === 's2')?.workerId).toBeNull();
    expect(next.absentWorkerIds).toEqual(['mikko']);
    expect(next.selectedShiftId).toBe('s2');
    expect(next.log[0]).toMatchObject({ kind: 'absence', workerId: 'mikko' });
  });

  it('reopens a shift the worker had taken over as a replacement', () => {
    let state = reducer(initialState(), { type: 'reportAbsence', workerId: 'mikko' });
    state = reducer(state, { type: 'assign', shiftId: 's2', workerId: 'elina' });
    state = reducer(state, { type: 'reportAbsence', workerId: 'elina' });

    expect(statusOf(state, 's2')).toBe('needs_cover');
    expect(statusOf(state, 's5')).toBe('needs_cover');
    expect(state.shifts.find((s) => s.id === 's2')?.workerId).toBeNull();
  });

  it('ignores a repeated absence report', () => {
    const once = reducer(initialState(), { type: 'reportAbsence', workerId: 'mikko' });
    expect(reducer(once, { type: 'reportAbsence', workerId: 'mikko' })).toBe(once);
  });

  it('assigns a valid replacement', () => {
    let state = reducer(initialState(), { type: 'reportAbsence', workerId: 'mikko' });
    state = reducer(state, { type: 'assign', shiftId: 's2', workerId: 'elina' });

    expect(statusOf(state, 's2')).toBe('covered');
    expect(state.shifts.find((s) => s.id === 's2')?.workerId).toBe('elina');
    expect(state.log[0]).toMatchObject({ kind: 'assigned', workerId: 'elina' });
  });

  it('refuses to assign someone who does not fit (overlap)', () => {
    const state = reducer(initialState(), { type: 'reportAbsence', workerId: 'mikko' });
    // Aino works 08:00–12:00, so she cannot cover 09:00–13:00.
    expect(reducer(state, { type: 'assign', shiftId: 's2', workerId: 'aino' })).toBe(state);
  });

  it('escalates a shift nobody can cover', () => {
    let state = reducer(initialState(), { type: 'reportAbsence', workerId: 'joonas' });
    state = reducer(state, { type: 'escalate', shiftId: 's4', resolution: 'offer_overtime' });

    expect(statusOf(state, 's4')).toBe('escalated');
    expect(state.shifts.find((s) => s.id === 's4')?.resolution).toBe('offer_overtime');
  });

  it('reset returns seed data', () => {
    const changed = reducer(initialState(), { type: 'reportAbsence', workerId: 'mikko' });
    expect(reducer(changed, { type: 'reset' })).toEqual(initialState());
  });
});
