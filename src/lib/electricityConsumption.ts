export const RATE_PERIODS = ["peak", "midPeak", "offPeak"] as const;
export type RatePeriod = typeof RATE_PERIODS[number];

export type ElectricityTariff =
  | { kind: "flat"; price: number }
  | { kind: "periods"; prices: Record<RatePeriod, number> };

export type DailyUse = number | Record<RatePeriod, number>;

const HOURS_PRECISION = 1_000_000;

// "1.500" and "1,500" could mean 1500 or 1.5, so they are rejected instead of guessed.
const THOUSANDS_LOOKALIKE = /^[1-9]\d{0,2}[.,]\d{3}$/;

export function parseElectricityNumber(input: string): number {
  const value = input.trim();
  if (THOUSANDS_LOOKALIKE.test(value)) return NaN;
  // Accept a decimal comma or point, with no thousands separators.
  return /^(?:\d{1,9}|\d{0,9}[.,]\d{1,6})$/.test(value)
    ? Number(value.replace(",", "."))
    : NaN;
}

function isNonNegative(value: number): boolean {
  return Number.isFinite(value) && value >= 0;
}

function isDailyHour(value: number): boolean {
  return isNonNegative(value) && value <= 24
    && Math.round(value * HOURS_PRECISION) / HOURS_PRECISION === value;
}

export function sumPeriodHours(use: Record<RatePeriod, number>): number {
  return RATE_PERIODS.reduce((total, period) =>
    total + Math.round(use[period] * HOURS_PRECISION), 0) / HOURS_PRECISION;
}

export function calculateElectricity(watts: number, days: number, use: DailyUse, tariff: ElectricityTariff) {
  if (!isNonNegative(watts) || !Number.isInteger(days) || days < 1 || days > 31) return null;

  if (typeof use === "number") {
    if (tariff.kind !== "flat" || !isDailyHour(use) || !isNonNegative(tariff.price)) return null;
    const kwh = watts / 1000 * (use * days);
    const cost = kwh * tariff.price;
    return Number.isFinite(kwh) && Number.isFinite(cost) ? { kwh, cost } : null;
  }

  if (tariff.kind !== "periods" || !RATE_PERIODS.every((period) =>
    isDailyHour(use[period]) && isNonNegative(tariff.prices[period]))) return null;

  const hours = sumPeriodHours(use);
  if (hours > 24) return null;

  const kwh = watts / 1000 * (hours * days);
  const cost = RATE_PERIODS.reduce((total, period) =>
    total + watts / 1000 * (use[period] * days) * tariff.prices[period], 0);
  return Number.isFinite(kwh) && Number.isFinite(cost) ? { kwh, cost } : null;
}

export function calculateLabelElectricity(
  consumption: { annualKwh: number } | { kwhPer100Cycles: number; weeklyCycles: number },
  days: number,
  tariff: ElectricityTariff,
) {
  if (tariff.kind !== "flat" || !isNonNegative(tariff.price)
    || !Number.isInteger(days) || days < 1 || days > 31) return null;

  let kwh: number;
  if ("annualKwh" in consumption) {
    if (!isNonNegative(consumption.annualKwh)) return null;
    kwh = consumption.annualKwh / 365 * days;
  } else {
    const { kwhPer100Cycles, weeklyCycles } = consumption;
    if (!isNonNegative(kwhPer100Cycles) || !isNonNegative(weeklyCycles)) return null;
    kwh = kwhPer100Cycles / 100 * weeklyCycles * (days / 7);
  }
  const cost = kwh * tariff.price;
  return Number.isFinite(kwh) && Number.isFinite(cost) ? { kwh, cost } : null;
}
