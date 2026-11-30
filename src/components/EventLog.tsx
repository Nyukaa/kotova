import { getDistrict, getWorker } from '../domain/lookup';
import { RESOLUTION_LABELS, timeRange } from '../format';
import type { Context, LogEntry } from '../types';

interface Props {
  entries: LogEntry[];
  ctx: Context;
}

function describe(entry: LogEntry, ctx: Context): string {
  switch (entry.kind) {
    case 'absence':
      return `${getWorker(ctx, entry.workerId).name} ilmoitti sairastumisesta.`;
    case 'assigned': {
      const shift = ctx.shifts.find((s) => s.id === entry.shiftId);
      const where = shift ? `${timeRange(shift)}, ${getDistrict(ctx, shift.districtId).name}` : '';
      return `${getWorker(ctx, entry.workerId).name} otti vuoron (${where}).`;
    }
    case 'escalated': {
      const shift = ctx.shifts.find((s) => s.id === entry.shiftId);
      const where = shift ? `${timeRange(shift)}, ${getDistrict(ctx, shift.districtId).name}` : '';
      return `Vuoro ${where}: ${RESOLUTION_LABELS[entry.resolution].toLowerCase()}.`;
    }
  }
}

export default function EventLog({ entries, ctx }: Props) {
  return (
    <section className="panel">
      <div className="panel-head">
        <span className="kicker">Tapahtumaloki</span>
      </div>
      <div className="panel-body">
        {entries.length === 0 ? (
          <p className="muted">Ei tapahtumia vielä.</p>
        ) : (
          <ul className="log">
            {entries.map((entry) => (
              <li key={entry.id}>{describe(entry, ctx)}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
