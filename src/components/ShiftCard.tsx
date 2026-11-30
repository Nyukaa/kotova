import { ArrowRight, Clock3, MapPin, UserRoundMinus } from 'lucide-react';
import { getDistrict, getWorker, workerIndex } from '../domain/lookup';
import { RESOLUTION_LABELS, formatHours, timeRange } from '../format';
import type { Context, Shift } from '../types';
import Avatar from './Avatar';

interface Props {
  shift: Shift;
  ctx: Context;
  /** True when the shift needs cover and nobody is available. */
  stuck: boolean;
  selected: boolean;
  onReportAbsence: (workerId: string) => void;
  onOpen: (shiftId: string) => void;
}

function tone(shift: Shift, stuck: boolean): 'plain' | 'warn' | 'danger' | 'ok' | 'done' {
  switch (shift.status) {
    case 'planned':
      return 'plain';
    case 'needs_cover':
      return stuck ? 'danger' : 'warn';
    case 'covered':
      return 'ok';
    case 'escalated':
      return 'done';
  }
}

function Tag({ shift, ctx, stuck }: Pick<Props, 'shift' | 'ctx' | 'stuck'>) {
  switch (shift.status) {
    case 'planned':
      return <span className="tag">Normaali</span>;
    case 'needs_cover':
      return stuck ? (
        <span className="tag tag-danger">Ei vapaita sijaisia</span>
      ) : (
        <span className="tag tag-warn">Sijainen tarvitaan</span>
      );
    case 'covered':
      return (
        <span className="tag tag-ok">
          Sijainen: {shift.workerId ? getWorker(ctx, shift.workerId).name : ''}
        </span>
      );
    case 'escalated':
      return (
        <span className="tag">
          Käsitelty: {shift.resolution ? RESOLUTION_LABELS[shift.resolution] : ''}
        </span>
      );
  }
}

export default function ShiftCard({ shift, ctx, stuck, selected, onReportAbsence, onOpen }: Props) {
  const district = getDistrict(ctx, shift.districtId);
  const original = getWorker(ctx, shift.originalWorkerId);
  const hours = (shift.end - shift.start) / 60;
  const isAbsent = shift.status !== 'planned';

  return (
    <article
      className={`shift shift-${tone(shift, stuck)}${selected ? ' shift-selected' : ''}`}
    >
      <div className="shift-time">
        <span className="shift-clock">
          <Clock3 size={15} aria-hidden="true" />
          <strong>{timeRange(shift)}</strong>
        </span>
        <span className="muted">{formatHours(hours)} h</span>
      </div>

      <div className="shift-main">
        <strong>{shift.customer}</strong>
        <span className="meta">
          <MapPin size={14} aria-hidden="true" />
          {district.name} · {district.postcode}
        </span>
      </div>

      <div className="shift-worker">
        <Avatar name={original.name} index={workerIndex(ctx, original.id)} small muted={isAbsent} />
        <span className={isAbsent ? 'muted' : ''}>
          {isAbsent ? `Poissa: ${original.name}` : original.name}
        </span>
      </div>

      <div className="shift-actions">
        <Tag shift={shift} ctx={ctx} stuck={stuck} />
        {shift.status === 'planned' && (
          <button
            type="button"
            className="btn btn-outline"
            aria-label={`Ilmoita sairastuminen: ${original.name}, ${timeRange(shift)}`}
            onClick={() => onReportAbsence(original.id)}
          >
            <UserRoundMinus size={16} aria-hidden="true" />
            Ilmoita sairastuminen
          </button>
        )}
        {shift.status === 'needs_cover' && (
          <button
            type="button"
            className="btn btn-outline"
            aria-label={`Avaa ehdotukset: ${district.name}, ${timeRange(shift)}`}
            onClick={() => onOpen(shift.id)}
          >
            Avaa ehdotukset
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        )}
      </div>
    </article>
  );
}
