import type { Component, ComponentType } from "./types";

export const componentTypes: ComponentType[] = [
  "motor",
  "gearbox",
  "shaft",
  "bearing",
  "pulley",
  "conveyor",
];

export function createComponent(
  type: ComponentType,
  name: string,
  id: string,
): Component {
  const base = { id, name, metadata: {} };

  switch (type) {
    case "motor":
      return { ...base, type, specifications: { powerKw: 15, voltageV: 400, speedRpm: 1470 } };
    case "gearbox":
      return {
        ...base,
        type,
        specifications: { ratio: 20, inputSpeedRpm: 1470, outputTorqueNm: 1909 },
      };
    case "shaft":
      return { ...base, type, specifications: { diameterMm: 45, lengthMm: 500, material: "Steel" } };
    case "bearing":
      return {
        ...base,
        type,
        specifications: { boreMm: 40, outerDiameterMm: 80, loadRatingKN: 30 },
      };
    case "pulley":
      return { ...base, type, specifications: { diameterMm: 320, widthMm: 600, material: "Steel" } };
    case "conveyor":
      return {
        ...base,
        type,
        specifications: { beltWidthMm: 600, lengthMm: 10000, speedMPerSec: 1.2 },
      };
  }
}
