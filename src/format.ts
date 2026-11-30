import { getDistrict } from './domain/lookup';
import type { Context, Rejection, Resolution } from './types';

export const minutesToTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

export const timeRange = (s: { start: number; end: number }) =>
  `${minutesToTime(s.start)}–${minutesToTime(s.end)}`;

export const formatHours = (hours: number) =>
  hours.toLocaleString('fi-FI', { maximumFractionDigits: 1 });

export const RESOLUTION_LABELS: Record<Resolution, string> = {
  reschedule_customer: 'Ehdota asiakkaalle uutta aikaa',
  offer_overtime: 'Tarjoa ylityötä',
  cancel_and_notify: 'Peru vuoro ja ilmoita asiakkaalle',
};

/** Human-readable (Finnish) explanation of why a worker was rejected. */
export function describeRejection(rejection: Rejection, ctx: Context): string {
  const { reason } = rejection;
  switch (reason.type) {
    case 'absent':
      return 'sairas tänään.';
    case 'overlap': {
      const other = ctx.shifts.find((s) => s.id === reason.shiftId);
      return other
        ? `vuoro ${timeRange(other)} (${getDistrict(ctx, other.districtId).name}) on päällekkäin.`
        : 'päällekkäinen vuoro.';
    }
    case 'travel': {
      const other = ctx.shifts.find((s) => s.id === reason.shiftId);
      const place = other ? getDistrict(ctx, other.districtId).name : 'toinen vuoro';
      return `${place}: matka noin ${reason.neededMin} min, aikaa vain ${reason.gapMin} min.`;
    }
    case 'weekly_limit':
      return `viikkotunnit ylittyisivät (${formatHours(reason.hoursAfter)} / ${formatHours(reason.max)} h).`;
  }
}
