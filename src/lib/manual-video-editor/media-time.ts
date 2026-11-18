/**
 * The editor stores timeline positions as integer ticks. Source media retains
 * its native PTS/time-base, so mixed frame rates and VFR media stay exact.
 */
export const TIMELINE_TICKS_PER_SECOND = 141_120_000;

export type SourceTimeBase = Readonly<{
  numerator: number;
  denominator: number;
}>;

export type TimeRounding = "floor" | "ceil" | "nearest";

export type ExactRational = Readonly<{
  numerator: bigint;
  denominator: bigint;
}>;

const TICKS_PER_SECOND = BigInt(TIMELINE_TICKS_PER_SECOND);

export function assertSafeInteger(value: number, fieldName: string): void {
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`${fieldName} must be a safe integer`);
  }
}

export function assertValidTimelineTicks(ticks: number, fieldName = "timeline ticks"): void {
  assertSafeInteger(ticks, fieldName);
  if (ticks < 0) {
    throw new RangeError(`${fieldName} must be greater than or equal to zero`);
  }
}

export function assertValidSourceTimeBase(timeBase: SourceTimeBase): void {
  assertSafeInteger(timeBase.numerator, "source time base numerator");
  assertSafeInteger(timeBase.denominator, "source time base denominator");
  if (timeBase.numerator <= 0 || timeBase.denominator <= 0) {
    throw new RangeError("source time base numerator and denominator must be greater than zero");
  }
}

export function assertValidSourcePts(pts: number, fieldName = "source PTS"): void {
  assertSafeInteger(pts, fieldName);
  if (pts < 0) {
    throw new RangeError(`${fieldName} must be greater than or equal to zero`);
  }
}

export function sourcePtsToTimelineTicksExact(pts: number, timeBase: SourceTimeBase): ExactRational {
  assertValidSourcePts(pts);
  assertValidSourceTimeBase(timeBase);
  return reduceRational(
    BigInt(pts) * BigInt(timeBase.numerator) * TICKS_PER_SECOND,
    BigInt(timeBase.denominator),
  );
}

export function sourcePtsToTimelineTicks(
  pts: number,
  timeBase: SourceTimeBase,
  rounding: TimeRounding,
): number {
  return rationalToSafeInteger(sourcePtsToTimelineTicksExact(pts, timeBase), rounding, "timeline ticks");
}

/**
 * A timeline placement must never silently round a source range. Source PTS
 * remains canonical, while this value controls collision and edit geometry.
 */
export function sourcePtsRangeToTimelineTicks(
  sourceInPts: number,
  sourceOutPts: number,
  timeBase: SourceTimeBase,
): number {
  return exactRationalToSafeInteger(
    sourcePtsRangeToTimelineTicksExactRational(sourceInPts, sourceOutPts, timeBase),
    "source PTS range",
  );
}

/**
 * Converts a valid source range into integer timeline geometry with an
 * explicit rounding policy. Source PTS and frame boundaries remain the
 * canonical render inputs; only the shared integer layout grid is quantized.
 */
export function sourcePtsRangeToTimelineTicksRounded(
  sourceInPts: number,
  sourceOutPts: number,
  timeBase: SourceTimeBase,
  rounding: TimeRounding,
): number {
  return rationalToSafeInteger(
    sourcePtsRangeToTimelineTicksExactRational(sourceInPts, sourceOutPts, timeBase),
    rounding,
    "source PTS range",
  );
}

export function timelineTicksToSourcePtsExact(ticks: number, timeBase: SourceTimeBase): ExactRational {
  assertValidTimelineTicks(ticks);
  assertValidSourceTimeBase(timeBase);
  return reduceRational(
    BigInt(ticks) * BigInt(timeBase.denominator),
    TICKS_PER_SECOND * BigInt(timeBase.numerator),
  );
}

/**
 * Converts a timeline location back to the source PTS grid. The requested
 * rounding mode is the explicit source-frame snapping policy.
 */
export function timelineTicksToSourcePts(
  ticks: number,
  timeBase: SourceTimeBase,
  rounding: TimeRounding,
): number {
  return rationalToSafeInteger(timelineTicksToSourcePtsExact(ticks, timeBase), rounding, "source PTS");
}

function reduceRational(numerator: bigint, denominator: bigint): ExactRational {
  if (denominator <= BigInt(0)) {
    throw new RangeError("rational denominator must be greater than zero");
  }
  const divisor = greatestCommonDivisor(numerator, denominator);
  return { numerator: numerator / divisor, denominator: denominator / divisor };
}

function greatestCommonDivisor(left: bigint, right: bigint): bigint {
  let a = left < BigInt(0) ? -left : left;
  let b = right < BigInt(0) ? -right : right;
  while (b !== BigInt(0)) {
    [a, b] = [b, a % b];
  }
  return a || BigInt(1);
}

function rationalToSafeInteger(value: ExactRational, rounding: TimeRounding, fieldName: string): number {
  const quotient = value.numerator / value.denominator;
  const remainder = value.numerator % value.denominator;
  let rounded = quotient;

  if (rounding === "ceil" && remainder !== BigInt(0)) {
    rounded += BigInt(1);
  }
  if (rounding === "nearest" && remainder * BigInt(2) >= value.denominator) {
    rounded += BigInt(1);
  }
  if (rounding !== "floor" && rounding !== "ceil" && rounding !== "nearest") {
    throw new RangeError(`unsupported time rounding mode: ${rounding satisfies never}`);
  }

  const result = Number(rounded);
  assertSafeInteger(result, fieldName);
  return result;
}

function exactRationalToSafeInteger(value: ExactRational, fieldName: string): number {
  if (value.denominator !== BigInt(1)) {
    throw new RangeError(`${fieldName} cannot be represented exactly by timeline ticks`);
  }
  const result = Number(value.numerator);
  assertSafeInteger(result, fieldName);
  return result;
}

function sourcePtsRangeToTimelineTicksExactRational(sourceInPts: number, sourceOutPts: number, timeBase: SourceTimeBase): ExactRational {
  assertValidSourcePts(sourceInPts, "source in PTS");
  assertValidSourcePts(sourceOutPts, "source out PTS");
  if (sourceOutPts < sourceInPts) throw new RangeError("source PTS range must not be negative");
  assertValidSourceTimeBase(timeBase);
  return reduceRational(
    BigInt(sourceOutPts - sourceInPts) * BigInt(timeBase.numerator) * TICKS_PER_SECOND,
    BigInt(timeBase.denominator),
  );
}
