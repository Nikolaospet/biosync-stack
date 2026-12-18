/**
 * The Pro free trial: every new install gets Pro for TRIAL_DAYS, starting at
 * first launch, with no account and no payment method.
 *
 * Pure functions only — the start time is persisted by the store layer and
 * passed in, so this stays testable and platform-neutral.
 */

export const TRIAL_DAYS = 7;

const DAY_MS = 86_400_000;

export interface TrialState {
  /** Pro is unlocked by the trial right now. */
  active: boolean;
  /** The trial existed and has run out. */
  expired: boolean;
  /** Whole days left, rounded up, so the last day reads "1 day left". 0 once over. */
  daysLeft: number;
  /** When the trial ends, or null if it has not started. */
  endsAt: Date | null;
}

export const noTrial: TrialState = { active: false, expired: false, daysLeft: 0, endsAt: null };

export function trialEndsAt(startedAt: number, days = TRIAL_DAYS): number {
  return startedAt + days * DAY_MS;
}

export function evaluateTrial(
  startedAt: number | null,
  now: number = Date.now(),
  days = TRIAL_DAYS,
): TrialState {
  if (startedAt == null || !Number.isFinite(startedAt)) return noTrial;

  const end = trialEndsAt(startedAt, days);
  // A start time in the future means the clock moved back; treat it as a fresh
  // start rather than granting extra days.
  const effectiveNow = Math.max(now, startedAt);
  const remaining = end - effectiveNow;

  if (remaining <= 0) {
    return { active: false, expired: true, daysLeft: 0, endsAt: new Date(end) };
  }
  return {
    active: true,
    expired: false,
    daysLeft: Math.min(days, Math.ceil(remaining / DAY_MS)),
    endsAt: new Date(end),
  };
}

/** Milliseconds until the trial ends, for scheduling a re-check. Null if not active. */
export function msUntilTrialEnds(startedAt: number | null, now: number = Date.now()): number | null {
  const state = evaluateTrial(startedAt, now);
  if (!state.active || !state.endsAt) return null;
  return state.endsAt.getTime() - now;
}
