import {
  BriefcaseBusiness,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Info,
  RotateCcw,
  ShieldCheck,
  TriangleAlert,
  UsersRound,
} from "lucide-react";
import { Fragment, useEffect, useMemo, useReducer, useRef } from "react";
import EventLog from "./components/EventLog";
import ReplacementPanel from "./components/ReplacementPanel";
import ShiftCard from "./components/ShiftCard";
import { DEMO_DATE_LABEL, DISTRICTS, WORKERS } from "./data/seed";
import { findReplacements } from "./domain/replacement";
import { loadState, saveState } from "./storage";
import { reducer } from "./state";
import type { Context } from "./types";
import { useMediaQuery } from "./useMediaQuery";

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);

  useEffect(() => {
    saveState(state);
  }, [state]);

  // On narrow screens the panel is shown right under the selected shift card.
  const isMobile = useMediaQuery("(max-width: 900px)");
  const inlinePanelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (isMobile) {
      inlinePanelRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [isMobile, state.selectedShiftId]);

  const ctx: Context = useMemo(
    () => ({
      workers: WORKERS,
      districts: DISTRICTS,
      shifts: state.shifts,
      absentWorkerIds: state.absentWorkerIds,
    }),
    [state.shifts, state.absentWorkerIds],
  );

  // Replacement search for every open shift, so the list can flag the stuck ones.
  const results = useMemo(() => {
    const map = new Map<string, ReturnType<typeof findReplacements>>();
    for (const shift of state.shifts) {
      if (shift.status === "needs_cover")
        map.set(shift.id, findReplacements(shift, ctx));
    }
    return map;
  }, [state.shifts, ctx]);

  const selected =
    state.shifts.find((s) => s.id === state.selectedShiftId) ?? null;

  const panel = (
    <ReplacementPanel
      shift={selected}
      result={selected ? (results.get(selected.id) ?? null) : null}
      ctx={ctx}
      dispatch={dispatch}
    />
  );

  const needCover = state.shifts.filter(
    (s) => s.status === "needs_cover",
  ).length;
  const handled = state.shifts.filter(
    (s) => s.status === "covered" || s.status === "escalated",
  ).length;
  const working = WORKERS.length - state.absentWorkerIds.length;

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="brand">
            <span className="brand-symbol">
              <CalendarClock size={20} aria-hidden="true" />
            </span>
            <span>
              vuorojen ohjaus
              <small>Sijaisen haku</small>
            </span>
          </div>
          <span className="demo-badge">
            <span className="dot" />
            Demoympäristö
          </span>
        </div>
      </header>

      <main className="content">
        <section className="intro">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-line" />
              Päivän suunnitelma
            </p>
            <h1>{DEMO_DATE_LABEL}</h1>
            <p className="muted intro-text">
              Kun työntekijä sairastuu, näet heti kuka voi ottaa vuoron ja miksi
              muut eivät voi.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => dispatch({ type: "reset" })}
          >
            <RotateCcw size={16} aria-hidden="true" />
            Nollaa demodata
          </button>
        </section>

        <p className="note">
          <ShieldCheck size={16} aria-hidden="true" />
          <span>
            <strong>Demoympäristö.</strong> Kaikki työntekijät ja asiakkaat ovat
            kuvitteellisia. Ei yhteyksiä oikeisiin järjestelmiin, viestejä ei
            lähetetä.
          </span>
        </p>

        <section className="summary" aria-label="Päivän yhteenveto">
          <div className="summary-item">
            <span className="summary-icon blue">
              <CalendarDays size={20} aria-hidden="true" />
            </span>
            <div>
              <small>Päivä</small>
              <strong className="summary-date">{DEMO_DATE_LABEL}</strong>
            </div>
          </div>
          <div className="summary-item">
            <span className="summary-icon blue">
              <BriefcaseBusiness size={20} aria-hidden="true" />
            </span>
            <div>
              <small>Vuorot</small>
              <strong>{state.shifts.length}</strong>
            </div>
          </div>
          <div className="summary-item">
            <span className="summary-icon green">
              <UsersRound size={20} aria-hidden="true" />
            </span>
            <div>
              <small>Tiimi töissä</small>
              <strong>
                {working} <i>/ {WORKERS.length}</i>
              </strong>
            </div>
          </div>
          <div className="summary-item">
            <span
              className={`summary-icon ${needCover > 0 ? "orange" : "green"}`}
            >
              {needCover > 0 ? (
                <TriangleAlert size={20} aria-hidden="true" />
              ) : (
                <CheckCircle2 size={20} aria-hidden="true" />
              )}
            </span>
            <div>
              <small>Vaatii huomiota</small>
              <strong>{needCover}</strong>
              <span className="summary-sub">{handled} hoidettu</span>
            </div>
          </div>
        </section>

        <div className="layout">
          <section className="shifts" aria-labelledby="shifts-title">
            <h2 id="shifts-title">Päivän vuorot</h2>
            <div className="shift-list">
              {state.shifts.map((shift) => (
                <Fragment key={shift.id}>
                  <ShiftCard
                    shift={shift}
                    ctx={ctx}
                    stuck={results.get(shift.id)?.candidates.length === 0}
                    selected={shift.id === state.selectedShiftId}
                    onReportAbsence={(workerId) =>
                      dispatch({ type: "reportAbsence", workerId })
                    }
                    onOpen={(shiftId) => dispatch({ type: "select", shiftId })}
                  />
                  {isMobile && shift.id === state.selectedShiftId && (
                    <div ref={inlinePanelRef}>{panel}</div>
                  )}
                </Fragment>
              ))}
            </div>
          </section>

          <aside className="side">
            {!isMobile && panel}
            <EventLog entries={state.log} ctx={ctx} />
          </aside>
        </div>

        <p className="bottom-note">
          <Info size={16} aria-hidden="true" />
          <span>
            Matka-ajat ovat arvio kaupunginosien koordinaateista (8 min + 2,5
            min/km), eivät oikeita reittejä.
          </span>
        </p>
      </main>
    </div>
  );
}
