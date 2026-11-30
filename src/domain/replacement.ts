import { travelMinutes } from './geo';
import { getDistrict } from './lookup';
import type {
  Candidate,
  Context,
  Rejection,
  RejectionReason,
  ReplacementResult,
  Shift,
  Worker,
} from '../types';

const overlaps = (a: Shift, b: Shift) => a.start < b.end && b.start < a.end;

/** Hours planned this week, including today's shifts currently assigned. */
export function weeklyHours(worker: Worker, shifts: Shift[]): number {
  const todayMinutes = shifts
    .filter((s) => s.workerId === worker.id)
    .reduce((sum, s) => sum + (s.end - s.start), 0);
  return worker.hoursOtherDays + todayMinutes / 60;
}

function travelBetween(ctx: Context, a: Shift, b: Shift): number {
  return travelMinutes(getDistrict(ctx, a.districtId), getDistrict(ctx, b.districtId));
}

/** First reason the target shift cannot fit into the worker's day, if any. */
function findConflict(ctx: Context, target: Shift, own: Shift[]): RejectionReason | null {
  const overlapping = own.find((o) => overlaps(o, target));
  if (overlapping) return { type: 'overlap', shiftId: overlapping.id };

  for (const o of own) {
    const gapMin = o.end <= target.start ? target.start - o.end : o.start - target.end;
    const neededMin = travelBetween(ctx, o, target);
    if (gapMin < neededMin) {
      return { type: 'travel', shiftId: o.id, gapMin, neededMin };
    }
  }
  return null;
}

/**
 * Extra driving caused by inserting the target shift between the worker's
 * previous and next shift (the classic "insertion cost").
 */
function extraTravel(ctx: Context, target: Shift, own: Shift[]): number {
  const before = own
    .filter((o) => o.end <= target.start)
    .sort((a, b) => b.end - a.end)[0];
  const after = own
    .filter((o) => o.start >= target.end)
    .sort((a, b) => a.start - b.start)[0];

  if (before && after) {
    return (
      travelBetween(ctx, before, target) +
      travelBetween(ctx, target, after) -
      travelBetween(ctx, before, after)
    );
  }
  if (before) return travelBetween(ctx, before, target);
  if (after) return travelBetween(ctx, target, after);
  return 0;
}

/**
 * Finds who can cover a shift. Returns ranked candidates (least extra
 * driving first, then fewest weekly hours) and, for everyone else, the
 * reason they were rejected, so the dispatcher can see why.
 */
export function findReplacements(target: Shift, ctx: Context): ReplacementResult {
  const candidates: Candidate[] = [];
  const rejected: Rejection[] = [];
  const durationHours = (target.end - target.start) / 60;

  for (const worker of ctx.workers) {
    if (worker.id === target.originalWorkerId) continue;

    if (ctx.absentWorkerIds.includes(worker.id)) {
      rejected.push({ workerId: worker.id, reason: { type: 'absent' } });
      continue;
    }

    const own = ctx.shifts.filter((s) => s.workerId === worker.id && s.id !== target.id);

    const conflict = findConflict(ctx, target, own);
    if (conflict) {
      rejected.push({ workerId: worker.id, reason: conflict });
      continue;
    }

    const hoursAfter = weeklyHours(worker, ctx.shifts) + durationHours;
    if (hoursAfter > worker.maxWeeklyHours) {
      rejected.push({
        workerId: worker.id,
        reason: { type: 'weekly_limit', hoursAfter, max: worker.maxWeeklyHours },
      });
      continue;
    }

    candidates.push({
      workerId: worker.id,
      extraTravelMin: extraTravel(ctx, target, own),
      hoursAfter,
    });
  }

  candidates.sort(
    (a, b) => a.extraTravelMin - b.extraTravelMin || a.hoursAfter - b.hoursAfter,
  );
  return { candidates, rejected };
}
