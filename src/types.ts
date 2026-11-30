export interface District {
  id: string;
  name: string;
  postcode: string;
  /** Approximate district centre, used only for travel-time estimates. */
  lat: number;
  lng: number;
}

export interface Worker {
  id: string;
  name: string;
  /** Hours already planned on other days of this week (demo data). */
  hoursOtherDays: number;
  maxWeeklyHours: number;
}

export type ShiftStatus = 'planned' | 'needs_cover' | 'covered' | 'escalated';

export type Resolution =
  | 'reschedule_customer'
  | 'offer_overtime'
  | 'cancel_and_notify';

export interface Shift {
  id: string;
  customer: string;
  districtId: string;
  /** Minutes from midnight. */
  start: number;
  end: number;
  originalWorkerId: string;
  /** Current assignee; null while the shift needs cover. */
  workerId: string | null;
  status: ShiftStatus;
  resolution?: Resolution;
}

export interface Context {
  workers: Worker[];
  districts: District[];
  shifts: Shift[];
  absentWorkerIds: string[];
}

export type RejectionReason =
  | { type: 'absent' }
  | { type: 'overlap'; shiftId: string }
  | { type: 'travel'; shiftId: string; gapMin: number; neededMin: number }
  | { type: 'weekly_limit'; hoursAfter: number; max: number };

export interface Rejection {
  workerId: string;
  reason: RejectionReason;
}

export interface Candidate {
  workerId: string;
  /** Extra driving this shift adds to the worker's day, in minutes. */
  extraTravelMin: number;
  hoursAfter: number;
}

export interface ReplacementResult {
  candidates: Candidate[];
  rejected: Rejection[];
}

export type LogEntry = { id: number } & (
  | { kind: 'absence'; workerId: string }
  | { kind: 'assigned'; shiftId: string; workerId: string }
  | { kind: 'escalated'; shiftId: string; resolution: Resolution }
);

export interface AppState {
  shifts: Shift[];
  absentWorkerIds: string[];
  log: LogEntry[];
  nextLogId: number;
  selectedShiftId: string | null;
}
