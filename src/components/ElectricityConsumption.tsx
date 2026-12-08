"use client";

import { useId, useRef, useState } from "react";
import {
  calculateElectricity, calculateLabelElectricity, parseElectricityNumber, RATE_PERIODS, sumPeriodHours,
  type ElectricityTariff, type RatePeriod,
} from "@/lib/electricityConsumption";

const copy = {
  es: {
    source: "Dato de consumo", power: "Potencia y horas", annual: "Etiqueta · kWh/año",
    cycles: "Etiqueta · kWh/100 ciclos", frequency: "Ciclos por semana",
    annualHint: "Copia el consumo anual de la etiqueta, por ejemplo el de un frigorífico.",
    cyclesHint: "Copia los kWh por 100 ciclos del programa indicado en la etiqueta.",
    powerMath: "Potencia en W ÷ 1000 × horas diarias × días. Usa la potencia media durante el uso.",
    annualMath: "kWh/año ÷ 365 × días del mes.",
    cyclesMath: "kWh/100 ciclos ÷ 100 × ciclos por semana × días del mes ÷ 7.",
    priceMath: "Consumo × precio por kWh. Con tramos se calcula por separado y se suman los costes.",
    priceHint: "Busca el precio por kWh en el apartado de energía de tu factura. 0,20 €/kWh es un ejemplo.",
    scope: "La estimación cubre la energía. La factura también puede incluir potencia contratada, alquiler, impuestos y descuentos.",
    flatLabelHint: "Para calcular con etiquetas, elige Precio único. Los tramos usan potencia y horas.",
    total: "Total de los aparatos", download: "Descargar resumen",
    complete: "Completa el precio y los datos de cada aparato para ver el total y descargar el resumen.",
    empty: "Introduce los datos de consumo y el precio para calcular la estimación.",
    tariff: "Tarifa eléctrica", flat: "Precio único", periods: "Tramos horarios",
    days: "Días del mes", price: "Precio (€/kWh)",
    period: { peak: "Punta", midPeak: "Llano", offPeak: "Valle" },
    device: "Aparato", name: "Nombre (opcional)", watts: "Potencia (W)",
    hours: "Horas de uso al día", periodHours: "Horas al día",
    add: "Añadir aparato", remove: "Quitar",
    energy: "Consumo mensual", cost: "Coste mensual de energía",
    periodHint: "Introduce el promedio diario de horas en cada tramo de tu tarifa. Usa 0 en los tramos sin uso.",
    numberHint: "Usa coma o punto para los decimales (hasta 6). Sin separador de miles: escribe 1500, no 1.500 ni 1,500.",
    invalidNumber: "Introduce un número positivo o cero, sin separador de miles, con hasta 9 cifras enteras y 6 decimales.",
    invalidDays: "Introduce un número entero entre 1 y 31.",
    invalidHours: "Introduce entre 0 y 24 horas con hasta 6 decimales.",
    totalHours: "La suma de horas de los tramos no puede superar 24 al día.",
  },
  en: {
    source: "Energy use input", power: "Power and hours", annual: "Label · kWh/year",
    cycles: "Label · kWh/100 cycles", frequency: "Cycles per week",
    annualHint: "Enter the annual energy use from the label, for example on a fridge.",
    cyclesHint: "Enter the kWh per 100 cycles for the programme shown on the label.",
    powerMath: "Watts ÷ 1,000 × daily hours × days. Use average power while the appliance is running.",
    annualMath: "kWh/year ÷ 365 × days in the month.",
    cyclesMath: "kWh/100 cycles ÷ 100 × weekly cycles × days in the month ÷ 7.",
    priceMath: "Energy use × price per kWh. With time-of-use rates, each period is priced separately and the costs are added together.",
    priceHint: "Find the price per kWh under energy charges on your bill. €0.20/kWh is an example.",
    scope: "This estimate covers energy use. Your bill may also include standing charges, meter rental, taxes and discounts.",
    flatLabelHint: "Choose Flat rate to use energy labels. Time-of-use rates use power and hours.",
    total: "All appliances", download: "Download summary",
    complete: "Enter the price and the details for every appliance to see the total and download the summary.",
    empty: "Enter energy use and pricing details to see an estimate.",
    tariff: "Electricity tariff", flat: "Flat rate", periods: "Time-of-use rates",
    days: "Days in the month", price: "Price (€/kWh)",
    period: { peak: "Peak", midPeak: "Mid-peak", offPeak: "Off-peak" },
    device: "Appliance", name: "Name (optional)", watts: "Power (W)",
    hours: "Daily hours of use", periodHours: "Hours per day",
    add: "Add appliance", remove: "Remove",
    energy: "Monthly energy use", cost: "Monthly energy cost",
    periodHint: "Enter the average daily hours in each period of your tariff. Use 0 for periods with no usage.",
    numberHint: "Use a decimal point or comma (up to 6 digits). No thousands separators: write 1500, not 1,500 or 1.500.",
    invalidNumber: "Enter a non-negative number without thousands separators, with up to 9 digits before and 6 after the decimal separator.",
    invalidDays: "Enter a whole number from 1 to 31.",
    invalidHours: "Enter 0 to 24 hours with up to 6 decimal places.",
    totalHours: "Hours across all periods must add up to 24 or less per day.",
  },
};

const fieldClass = "w-full min-w-0 rounded-lg border border-border/50 bg-surface min-h-11 px-3 py-2 text-base text-text focus-visible:outline-2 focus-visible:outline-primary";
const buttonClass = "rounded-lg border border-border/50 min-h-11 px-3 py-2 text-sm font-medium text-text hover:bg-surface focus-visible:outline-2 focus-visible:outline-primary";
const panelClass = "min-w-0 space-y-3 rounded-xl border border-border/40 bg-surface/40 p-3 sm:p-4";
// The site is dark-only, so the error color must be legible on it without a dark: variant.
const errorClass = "text-sm text-red-400";

function DecimalField({ label, value, onChange, error, integer = false }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  integer?: boolean;
}) {
  const id = useId();
  return (
    <div className="min-w-0 space-y-1">
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      <input id={id} type="text" inputMode={integer ? "numeric" : "decimal"} value={value}
        onChange={(event) => onChange(event.target.value)} className={fieldClass}
        aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} />
      {error && <p id={`${id}-error`} className={errorClass}>{error}</p>}
    </div>
  );
}

interface Appliance {
  id: number;
  name: string;
  source: "power" | "annual" | "cycles";
  annual: string;
  cycles: string;
  frequency: string;
  watts: string;
  hours: string;
  periodHours: Record<RatePeriod, string>;
}

const emptyAppliance = (id: number): Appliance => ({
  id, name: "", source: "power", annual: "", cycles: "", frequency: "", watts: "", hours: "1", periodHours: { peak: "0", midPeak: "0", offPeak: "1" },
});

function parsePeriods(values: Record<RatePeriod, string>): Record<RatePeriod, number> {
  return {
    peak: parseElectricityNumber(values.peak),
    midPeak: parseElectricityNumber(values.midPeak),
    offPeak: parseElectricityNumber(values.offPeak),
  };
}

export default function ElectricityConsumption({ locale }: { locale: string }) {
  const language = locale === "en" ? "en" : "es";
  const t = copy[language];
  const [kind, setKind] = useState<ElectricityTariff["kind"]>("flat");
  const [daysInput, setDaysInput] = useState("30");
  const [flatPrice, setFlatPrice] = useState("0.20");
  const [prices, setPrices] = useState({ peak: "", midPeak: "", offPeak: "" });
  const [appliances, setAppliances] = useState<Appliance[]>([emptyAppliance(1)]);
  const nextId = useRef(2);
  const addButton = useRef<HTMLButtonElement>(null);
  const pendingFocus = useRef<number | null>(null);
  const modeId = useId();
  const days = /^\d+$/.test(daysInput.trim()) ? Number(daysInput) : NaN;
  const tariff: ElectricityTariff = kind === "flat"
    ? { kind, price: parseElectricityNumber(flatPrice) }
    : { kind, prices: parsePeriods(prices) };
  const formatLocale = language === "en" ? "en" : "es-ES";
  const energyFormat = new Intl.NumberFormat(formatLocale, { maximumFractionDigits: 6 });
  const costFormat = new Intl.NumberFormat(formatLocale, { style: "currency", currency: "EUR", maximumFractionDigits: 2 });
  const smallFormat = new Intl.NumberFormat(formatLocale, { maximumSignificantDigits: 3 });
  const smallCost = new Intl.NumberFormat(formatLocale, { style: "currency", currency: "EUR", maximumSignificantDigits: 3 });
  const invalidHours = (hours: number) => !Number.isFinite(hours) || hours > 24;
  const update = (id: number, patch: Partial<Appliance>) =>
    setAppliances((current) => current.map((item) => item.id === id ? { ...item, ...patch } : item));

  const energyText = (kwh: number) =>
    `${kwh > 0 && kwh < 0.000001 ? smallFormat.format(kwh) : energyFormat.format(kwh)} kWh`;
  const costText = (cost: number) =>
    cost > 0 && cost < 0.01 ? smallCost.format(cost) : costFormat.format(cost);

  const rows = appliances.map((appliance, index) => {
    const source = kind === "flat" ? appliance.source : "power";
    const watts = parseElectricityNumber(appliance.watts);
    const hours = parseElectricityNumber(appliance.hours);
    const periodHours = parsePeriods(appliance.periodHours);
    const result = source === "power"
      ? calculateElectricity(watts, days, kind === "flat" ? hours : periodHours, tariff)
      : calculateLabelElectricity(
        source === "annual"
          ? { annualKwh: parseElectricityNumber(appliance.annual) }
          : { kwhPer100Cycles: parseElectricityNumber(appliance.cycles), weeklyCycles: parseElectricityNumber(appliance.frequency) },
        days,
        tariff,
      );
    return { appliance, title: `${t.device} ${index + 1}`, source, watts, hours, periodHours, result };
  });
  const total = rows.reduce<{ kwh: number; cost: number } | null>((sum, { result }) =>
    sum && result ? { kwh: sum.kwh + result.kwh, cost: sum.cost + result.cost } : null,
    { kwh: 0, cost: 0 });

  function downloadSummary() {
    if (!total) return;
    const lines = rows.flatMap(({ appliance, title, result }) => result
      ? [`${appliance.name.trim() || title} · ${energyText(result.kwh)} · ${costText(result.cost)}`]
      : []);
    const summary = [
      `${t.energy} / ${t.cost} · ${t.days}: ${days}`,
      ...lines,
      `${t.total} · ${energyText(total.kwh)} · ${costText(total.cost)}`,
      t.scope,
    ].join("\n");
    const url = URL.createObjectURL(new Blob([summary], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = language === "es" ? "consumo-electrico.txt" : "electricity-use.txt";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="space-y-5">
      <fieldset className={panelClass}>
        <legend className="px-1 font-semibold">{t.tariff}</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor={modeId} className="block text-sm font-medium">{t.tariff}</label>
            <select id={modeId} className={fieldClass} value={kind}
              onChange={(event) => setKind(event.target.value === "periods" ? "periods" : "flat")}>
              <option value="flat">{t.flat}</option>
              <option value="periods">{t.periods}</option>
            </select>
          </div>
          <DecimalField label={t.days} value={daysInput} onChange={setDaysInput} integer
            error={Number.isInteger(days) && days >= 1 && days <= 31 ? undefined : t.invalidDays} />
        </div>
        <p className="text-sm text-text-muted">{t.priceHint}</p>
        <p className="text-sm text-text-muted">{t.numberHint}</p>
        {tariff.kind === "flat" ? (
          <DecimalField label={t.price} value={flatPrice} onChange={setFlatPrice}
            error={flatPrice.trim() && Number.isNaN(tariff.price) ? t.invalidNumber : undefined} />
        ) : (
          <>
            <p className="text-sm text-text-muted">{t.periodHint} {t.flatLabelHint}</p>
            <div className="grid gap-3 sm:grid-cols-3">
              {RATE_PERIODS.map((period) => (
                <DecimalField key={period} label={`${t.period[period]} · ${t.price}`} value={prices[period]}
                  onChange={(value) => setPrices((current) => ({ ...current, [period]: value }))}
                  error={prices[period].trim() && Number.isNaN(tariff.prices[period]) ? t.invalidNumber : undefined} />
              ))}
            </div>
          </>
        )}
      </fieldset>

      <div className="grid items-start gap-4 md:grid-cols-2">
        {rows.map(({ appliance, title, source, watts, hours, periodHours, result }) => {
          const totalExceeded = kind === "periods" && !RATE_PERIODS.some((period) => invalidHours(periodHours[period]))
            && sumPeriodHours(periodHours) > 24;

          return (
            <fieldset key={appliance.id} className={panelClass}>
              <legend className="px-1 font-semibold">{title}</legend>
              <label className="block space-y-1 text-sm font-medium">
                <span>{t.name}</span>
                <input className={fieldClass} type="text" value={appliance.name} maxLength={80}
                  ref={(input) => {
                    if (input && pendingFocus.current === appliance.id) {
                      pendingFocus.current = null;
                      input.focus();
                    }
                  }}
                  onChange={(event) => update(appliance.id, { name: event.target.value })} />
              </label>
              {kind === "flat" && (
                <label className="block space-y-1 text-sm font-medium">
                  <span>{t.source}</span>
                  <select className={fieldClass} value={source} onChange={(event) => {
                    const value = event.target.value;
                    update(appliance.id, { source: value === "annual" || value === "cycles" ? value : "power" });
                  }}>
                    <option value="power">{t.power}</option>
                    <option value="annual">{t.annual}</option>
                    <option value="cycles">{t.cycles}</option>
                  </select>
                </label>
              )}
              {source === "annual" && (
                <>
                  <p className="text-sm text-text-muted">{t.annualHint}</p>
                  <DecimalField label={t.annual} value={appliance.annual}
                    onChange={(annual) => update(appliance.id, { annual })}
                    error={appliance.annual.trim() && Number.isNaN(parseElectricityNumber(appliance.annual)) ? t.invalidNumber : undefined} />
                </>
              )}
              {source === "cycles" && (
                <>
                  <p className="text-sm text-text-muted">{t.cyclesHint}</p>
                  <DecimalField label={t.cycles} value={appliance.cycles}
                    onChange={(cycles) => update(appliance.id, { cycles })}
                    error={appliance.cycles.trim() && Number.isNaN(parseElectricityNumber(appliance.cycles)) ? t.invalidNumber : undefined} />
                  <DecimalField label={t.frequency} value={appliance.frequency}
                    onChange={(frequency) => update(appliance.id, { frequency })}
                    error={appliance.frequency.trim() && Number.isNaN(parseElectricityNumber(appliance.frequency)) ? t.invalidNumber : undefined} />
                </>
              )}
              {source === "power" && <DecimalField label={t.watts} value={appliance.watts}
                onChange={(watts) => update(appliance.id, { watts })}
                error={appliance.watts.trim() && Number.isNaN(watts) ? t.invalidNumber : undefined} />}
              {source === "power" && (kind === "flat" ? (
                <DecimalField label={t.hours} value={appliance.hours}
                  onChange={(hours) => update(appliance.id, { hours })}
                  error={invalidHours(hours) ? t.invalidHours : undefined} />
              ) : (
                <div className="grid gap-2">
                  {RATE_PERIODS.map((period) => (
                    <DecimalField key={period} label={`${t.period[period]} · ${t.periodHours}`} value={appliance.periodHours[period]}
                      onChange={(value) => update(appliance.id, { periodHours: { ...appliance.periodHours, [period]: value } })}
                      error={invalidHours(periodHours[period]) ? t.invalidHours : undefined} />
                  ))}
                  {totalExceeded && <p role="status" className={errorClass}>{t.totalHours}</p>}
                </div>
              ))}
              <div aria-live="polite" aria-atomic="true" className="rounded-lg bg-primary/10 p-3">
                {result ? (
                  <dl className="space-y-2 break-words">
                    <div>
                      <dt className="text-sm">{t.energy}</dt>
                      <dd className="font-semibold">{energyText(result.kwh)}</dd>
                    </div>
                    <div>
                      <dt className="text-sm">{t.cost}</dt>
                      <dd className="font-semibold">{costText(result.cost)}</dd>
                    </div>
                  </dl>
                ) : <p className="text-sm">{t.empty}</p>}
              </div>
              <p className="text-sm text-text-muted">
                {source === "annual" ? t.annualMath : source === "cycles" ? t.cyclesMath : t.powerMath}
              </p>
              {appliances.length > 1 && (
                <button type="button" className={buttonClass} aria-label={`${t.remove} ${appliance.name.trim() || title}`}
                  onClick={() => {
                    setAppliances((current) => current.filter((item) => item.id !== appliance.id));
                    addButton.current?.focus();
                  }}>
                  {t.remove}
                </button>
              )}
            </fieldset>
          );
        })}
      </div>
      <button type="button" ref={addButton} className={buttonClass} onClick={() => {
        const id = nextId.current++;
        pendingFocus.current = id;
        setAppliances((current) => [...current, emptyAppliance(id)]);
      }}>
        {t.add}
      </button>
      <section className={panelClass}>
        <h2 className="font-semibold">{t.total}</h2>
        <div role="status" className="break-words">
          {total ? <p>{energyText(total.kwh)} · {costText(total.cost)}</p> : <p>{t.complete}</p>}
        </div>
        <p className="text-sm text-text-muted">{t.priceMath} {t.scope}</p>
        <button type="button" className={`${buttonClass} disabled:opacity-50`} disabled={!total}
          onClick={downloadSummary}>{t.download}</button>
      </section>
    </div>
  );
}
