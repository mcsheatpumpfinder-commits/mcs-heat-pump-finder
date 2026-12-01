export const GRANT_AMOUNT = 7500;

const money = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
});

export function formatMoney(value: number): string {
  return money.format(value);
}

export function formatRange(min: number, max: number): string {
  return `${money.format(min)}–${money.format(max)}`;
}

export const HOMES = [
  {
    id: "small",
    label: "1–2 Bed Flat/Terrace",
    detail: "About 5–6 kW",
    sizeLabel: "5–6 kW",
    kwMin: 5,
    kwMax: 6,
    heatKwh: 8500,
    grossMin: 9500,
    grossMax: 11000,
  },
  {
    id: "semi",
    label: "3 Bed Semi-Detached",
    detail: "About 7–8 kW",
    sizeLabel: "7–8 kW",
    kwMin: 7,
    kwMax: 8,
    heatKwh: 12000,
    grossMin: 10500,
    grossMax: 12500,
  },
  {
    id: "detached",
    label: "4 Bed Detached",
    detail: "About 10–12 kW",
    sizeLabel: "10–12 kW",
    kwMin: 10,
    kwMax: 12,
    heatKwh: 16000,
    grossMin: 12000,
    grossMax: 14000,
  },
  {
    id: "large",
    label: "5+ Bed Large Home",
    detail: "About 14–16 kW",
    sizeLabel: "14–16 kW",
    kwMin: 14,
    kwMax: 16,
    heatKwh: 22000,
    grossMin: 13500,
    grossMax: 16000,
  },
] as const;

export const FUELS = [
  {
    id: "gas",
    label: "Mains Gas",
    unitPence: 6.3,
    efficiency: 0.9,
    assumption: "6.3p/kWh gas and a 90% efficient boiler",
  },
  {
    id: "oil",
    label: "Heating Oil",
    unitPence: 7.5,
    efficiency: 0.85,
    assumption: "7.5p/kWh oil and an 85% efficient boiler",
  },
  {
    id: "lpg",
    label: "LPG",
    unitPence: 11.5,
    efficiency: 0.85,
    assumption: "11.5p/kWh LPG and an 85% efficient boiler",
  },
  {
    id: "electric",
    label: "Direct Electric",
    unitPence: 24.5,
    efficiency: 1,
    assumption: "24.5p/kWh direct electric heating",
  },
] as const;

export const TARIFFS = [
  {
    id: "svt",
    label: "Standard Variable Electricity Tariff",
    detail: "About 24.5p/kWh, SCOP about 3.4",
    pence: 24.5,
    scop: 3.4,
  },
  {
    id: "smart",
    label: "Smart Heat Pump Tariff",
    detail: "e.g. Octopus Cosy / OVO Heat Pump Plus — 14.5p/kWh, SCOP about 3.6",
    pence: 14.5,
    scop: 3.6,
  },
] as const;

export const INSULATION = [
  {
    id: "well",
    label: "Well-insulated",
    factor: 0.85,
    detail: "About 15% less heat demand, so the recommended system is smaller.",
  },
  {
    id: "average",
    label: "Average",
    factor: 1,
    detail: "The baseline size and heat demand for this home.",
  },
  {
    id: "draughty",
    label: "Older & draughty",
    factor: 1.2,
    detail: "About 20% more heat demand, so the recommended system is larger.",
  },
] as const;

export type HomeId = (typeof HOMES)[number]["id"];
export type FuelId = (typeof FUELS)[number]["id"];
export type TariffId = (typeof TARIFFS)[number]["id"];
export type InsulationId = (typeof INSULATION)[number]["id"];

export type RunningEstimate = {
  home: (typeof HOMES)[number];
  fuel: (typeof FUELS)[number];
  tariff: (typeof TARIFFS)[number];
  insulation: (typeof INSULATION)[number];
  sizeLabel: string;
  grossLabel: string;
  netLabel: string;
  currentAnnual: number;
  heatPumpAnnual: number;
  difference: number;
  heatDemand: number;
};

function roundTen(value: number): number {
  return Math.round(value / 10) * 10;
}

export function annualHeatCost(heatKwh: number, unitPence: number, divisor: number): number {
  return roundTen((heatKwh / divisor) * (unitPence / 100));
}

export function formatKwRange(min: number, max: number): string {
  const low = Math.max(1, Math.round(min));
  const high = Math.max(low, Math.round(max));
  return low === high ? `${low} kW` : `${low}–${high} kW`;
}

export function estimateRunningCost(
  homeId: HomeId,
  fuelId: FuelId,
  tariffId: TariffId,
  insulationId: InsulationId = "average",
): RunningEstimate {
  const home = HOMES.find((item) => item.id === homeId) ?? HOMES[1];
  const fuel = FUELS.find((item) => item.id === fuelId) ?? FUELS[0];
  const tariff = TARIFFS.find((item) => item.id === tariffId) ?? TARIFFS[1];
  const insulation = INSULATION.find((item) => item.id === insulationId) ?? INSULATION[1];
  const heatDemand = Math.round((home.heatKwh * insulation.factor) / 100) * 100;
  const currentAnnual = annualHeatCost(heatDemand, fuel.unitPence, fuel.efficiency);
  const heatPumpAnnual = annualHeatCost(heatDemand, tariff.pence, tariff.scop);
  return {
    home,
    fuel,
    tariff,
    insulation,
    sizeLabel: formatKwRange(home.kwMin * insulation.factor, home.kwMax * insulation.factor),
    grossLabel: formatRange(home.grossMin, home.grossMax),
    netLabel: formatRange(home.grossMin - GRANT_AMOUNT, home.grossMax - GRANT_AMOUNT),
    currentAnnual,
    heatPumpAnnual,
    difference: currentAnnual - heatPumpAnnual,
    heatDemand,
  };
}

export function savingSentence(result: RunningEstimate): string {
  const amount = formatMoney(Math.abs(result.difference));
  if (Math.abs(result.difference) < 40) {
    return `On these assumptions the heat pump costs about the same to run each year as ${result.fuel.label.toLowerCase()}.`;
  }
  if (result.difference > 0) {
    return `On these assumptions the heat pump costs about ${amount} a year less than ${result.fuel.label.toLowerCase()}.`;
  }
  return `On these assumptions the heat pump costs about ${amount} a year more than ${result.fuel.label.toLowerCase()}. A smart heat pump tariff is the change that usually closes that gap.`;
}
