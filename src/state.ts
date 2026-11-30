import { DISTRICTS, SEED_SHIFTS, WORKERS } from './data/seed';
import { findReplacements } from './domain/replacement';
import type { AppState, Resolution } from './types';

export type Action =
  | { type: 'select'; shiftId: string | null }
  | { type: 'reportAbsence'; workerId: string }
  | { type: 'assign'; shiftId: string; workerId: string }
  | { type: 'escalate'; shiftId: string; resolution: Resolution }
  | { type: 'reset' };

export function initialState(): AppState {
  return {
    shifts: SEED_SHIFTS.map((s) => ({ ...s })),
    absentWorkerIds: [],
    log: [],
    nextLogId: 1,
    selectedShiftId: null,
  };
}

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'select':
      return { ...state, selectedShiftId: action.shiftId };

    case 'reportAbsence': {
      if (state.absentWorkerIds.includes(action.workerId)) return state;
      // Everything the worker is currently assigned to reopens, including a
      // shift they had just taken over as a replacement.
      const affected = (s: AppState['shifts'][number]) =>
        s.workerId === action.workerId && (s.status === 'planned' || s.status === 'covered');
      const shifts = state.shifts.map((s) =>
        affected(s) ? { ...s, status: 'needs_cover' as const, workerId: null } : s,
      );
      const first = shifts.find((s, i) => affected(state.shifts[i]) && s.status === 'needs_cover');
      return {
        ...state,
        shifts,
        absentWorkerIds: [...state.absentWorkerIds, action.workerId],
        selectedShiftId: first?.id ?? state.selectedShiftId,
        log: [{ id: state.nextLogId, kind: 'absence', workerId: action.workerId }, ...state.log],
        nextLogId: state.nextLogId + 1,
      };
    }

    case 'assign': {
      const target = state.shifts.find((s) => s.id === action.shiftId);
      if (!target || target.status !== 'needs_cover') return state;

      // Re-check on the way in, so the UI cannot assign someone who does not fit.
      const { candidates } = findReplacements(target, {
        workers: WORKERS,
        districts: DISTRICTS,
        shifts: state.shifts,
        absentWorkerIds: state.absentWorkerIds,
      });
      if (!candidates.some((c) => c.workerId === action.workerId)) return state;

      return {
        ...state,
        shifts: state.shifts.map((s) =>
          s.id === target.id ? { ...s, status: 'covered' as const, workerId: action.workerId } : s,
        ),
        log: [
          { id: state.nextLogId, kind: 'assigned', shiftId: target.id, workerId: action.workerId },
          ...state.log,
        ],
        nextLogId: state.nextLogId + 1,
      };
    }

    case 'escalate': {
      const target = state.shifts.find((s) => s.id === action.shiftId);
      if (!target || target.status !== 'needs_cover') return state;
      return {
        ...state,
        shifts: state.shifts.map((s) =>
          s.id === target.id
            ? { ...s, status: 'escalated' as const, resolution: action.resolution }
            : s,
        ),
        log: [
          {
            id: state.nextLogId,
            kind: 'escalated',
            shiftId: target.id,
            resolution: action.resolution,
          },
          ...state.log,
        ],
        nextLogId: state.nextLogId + 1,
      };
    }

    case 'reset':
      return initialState();
  }
}
