import {
  Check,
  CheckCircle2,
  Clock3,
  Info,
  MapPin,
  MousePointerClick,
  UserRoundMinus,
  X,
} from "lucide-react";
import type { Dispatch } from "react";
import { getDistrict, getWorker, workerIndex } from "../domain/lookup";
import {
  RESOLUTION_LABELS,
  describeRejection,
  formatHours,
  timeRange,
} from "../format";
import type { Action } from "../state";
import type { Context, ReplacementResult, Resolution, Shift } from "../types";
import Avatar from "./Avatar";

interface Props {
  shift: Shift | null;
  result: ReplacementResult | null;
  ctx: Context;
  dispatch: Dispatch<Action>;
}

const RESOLUTIONS = Object.keys(RESOLUTION_LABELS) as Resolution[];

export default function ReplacementPanel({
  shift,
  result,
  ctx,
  dispatch,
}: Props) {
  if (!shift) {
    return (
      <section className="panel panel-empty" aria-live="polite">
        <MousePointerClick size={20} aria-hidden="true" />
        <p>
          Valitse vuoro vasemmalta. Jos työntekijä sairastuu, paina
          &quot;Ilmoita sairastuminen&quot; ja järjestelmä ehdottaa sijaisia.
        </p>
      </section>
    );
  }

  const district = getDistrict(ctx, shift.districtId);
  const absent = getWorker(ctx, shift.originalWorkerId);
  const open = shift.status === "needs_cover";

  return (
    <section className="panel" aria-live="polite">
      <div className="panel-head">
        <span className="kicker">Vuoron tiedot</span>
        <span className={`tag ${open ? "tag-warn" : "tag-ok"}`}>
          <span className="tag-dot" />
          {open ? "Sijainen tarvitaan" : "Hoidettu"}
        </span>
        <button
          type="button"
          className="panel-close"
          onClick={() => dispatch({ type: "select", shiftId: null })}
        >
          <X size={16} aria-hidden="true" />
          Sulje
        </button>
      </div>

      <div className="panel-body">
        <h2>{shift.customer}</h2>

        <dl className="facts">
          <div>
            <Clock3 size={18} aria-hidden="true" />
            <span>
              <dt>Aika</dt>
              <dd>{timeRange(shift)}</dd>
            </span>
          </div>
          <div>
            <MapPin size={18} aria-hidden="true" />
            <span>
              <dt>Kaupunginosa</dt>
              <dd>
                {district.name} · {district.postcode}
              </dd>
            </span>
          </div>
          <div>
            <UserRoundMinus size={18} aria-hidden="true" />
            <span>
              <dt>Poissa</dt>
              <dd>{absent.name}</dd>
            </span>
          </div>
        </dl>

        {shift.status === "covered" && shift.workerId && (
          <p className="notice notice-ok">
            <CheckCircle2 size={18} aria-hidden="true" />
            Sijaiseksi valittu: {getWorker(ctx, shift.workerId).name}
          </p>
        )}

        {shift.status === "escalated" && shift.resolution && (
          <p className="notice notice-ok">
            <CheckCircle2 size={18} aria-hidden="true" />
            Käsitelty: {RESOLUTION_LABELS[shift.resolution]}
          </p>
        )}

        {open && result && result.candidates.length > 0 && (
          <div>
            <div className="section-head">
              <div>
                <h3>Valitse sijainen</h3>
                <p className="muted">Paras ensin: vähiten lisämatkaa</p>
              </div>
              <span className="count">{result.candidates.length} sopivaa</span>
            </div>
            <ul className="candidates">
              {result.candidates.map((c) => {
                const worker = getWorker(ctx, c.workerId);
                return (
                  <li key={c.workerId} className="candidate">
                    <Avatar
                      name={worker.name}
                      index={workerIndex(ctx, worker.id)}
                      small
                    />
                    <div className="candidate-copy">
                      <strong>{worker.name}</strong>
                      <span className="muted">
                        {c.extraTravelMin > 0
                          ? `Lisämatkaa noin ${c.extraTravelMin} min`
                          : "Ei lisämatkaa"}
                      </span>
                      <span className="muted">
                        Viikkotunnit {formatHours(c.hoursAfter)} /{" "}
                        {formatHours(worker.maxWeeklyHours)} h
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary"
                      aria-label={`Valitse sijaiseksi: ${worker.name}`}
                      onClick={() =>
                        dispatch({
                          type: "assign",
                          shiftId: shift.id,
                          workerId: c.workerId,
                        })
                      }
                    >
                      <Check size={16} aria-hidden="true" />
                      Valitse
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {open && result && result.candidates.length === 0 && (
          <div className="exception">
            <div className="exception-head">
              <Info size={18} aria-hidden="true" />
              <div>
                <strong>Vapaata sijaista ei löytynyt</strong>
                <p>Tässä syy jokaiselle työntekijälle.</p>
              </div>
            </div>
            <ul className="reasons">
              {result.rejected.map((r) => (
                <li key={r.workerId}>
                  <Avatar
                    name={getWorker(ctx, r.workerId).name}
                    index={workerIndex(ctx, r.workerId)}
                    small
                    muted
                  />
                  <span>
                    <strong>{getWorker(ctx, r.workerId).name}:</strong>{" "}
                    {describeRejection(r, ctx)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="kicker">Mitä tehdään?</p>
            <div className="resolutions">
              {RESOLUTIONS.map((resolution) => (
                <button
                  key={resolution}
                  type="button"
                  className="btn btn-secondary btn-left"
                  onClick={() =>
                    dispatch({
                      type: "escalate",
                      shiftId: shift.id,
                      resolution,
                    })
                  }
                >
                  {RESOLUTION_LABELS[resolution]}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
