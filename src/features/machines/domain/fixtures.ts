import { machineSchema } from "./schemas";

export const conveyorMachine = machineSchema.parse({
  id: "machine-conveyor-01",
  name: "Packaging line conveyor",
  description: "Motor-driven belt conveyor for the primary packaging line.",
  createdAt: "2025-01-12T09:00:00.000Z",
  updatedAt: "2025-01-12T09:00:00.000Z",
  components: [
    {
      id: "component-motor-01",
      type: "motor",
      name: "Drive motor",
      manufacturer: "Northstar Electric",
      model: "NSE-15-4P",
      specifications: { powerKw: 15, voltageV: 400, speedRpm: 1470 },
      metadata: { role: "primary drive" },
    },
    {
      id: "component-gearbox-01",
      type: "gearbox",
      name: "Reduction gearbox",
      manufacturer: "Motion Works",
      model: "MW-R20",
      specifications: { ratio: 20, inputSpeedRpm: 1470, outputTorqueNm: 1909 },
      metadata: {},
    },
    {
      id: "component-shaft-01",
      type: "shaft",
      name: "Drive shaft",
      manufacturer: "Motion Works",
      model: "MW-S45",
      specifications: { diameterMm: 45, lengthMm: 500, material: "Steel" },
      metadata: {},
    },
    {
      id: "component-pulley-01",
      type: "pulley",
      name: "Drive pulley",
      specifications: { diameterMm: 320, widthMm: 600, material: "Steel" },
      metadata: {},
    },
    {
      id: "component-conveyor-01",
      type: "conveyor",
      name: "Belt conveyor",
      specifications: { beltWidthMm: 600, lengthMm: 10000, speedMPerSec: 1.2 },
      metadata: { location: "Packaging line" },
    },
  ],
  connections: [
    {
      id: "connection-motor-gearbox-01",
      sourceComponentId: "component-motor-01",
      targetComponentId: "component-gearbox-01",
      connectionType: "mechanical",
      parameters: {},
    },
    {
      id: "connection-gearbox-shaft-01",
      sourceComponentId: "component-gearbox-01",
      targetComponentId: "component-shaft-01",
      connectionType: "mechanical",
      parameters: {},
    },
    {
      id: "connection-shaft-pulley-01",
      sourceComponentId: "component-shaft-01",
      targetComponentId: "component-pulley-01",
      connectionType: "mechanical",
      parameters: {},
    },
    {
      id: "connection-pulley-conveyor-01",
      sourceComponentId: "component-pulley-01",
      targetComponentId: "component-conveyor-01",
      connectionType: "mechanical",
      parameters: {},
    },
  ],
  diagramPositions: {
    "component-motor-01": { x: 300, y: 0 },
    "component-gearbox-01": { x: 300, y: 150 },
    "component-shaft-01": { x: 300, y: 300 },
    "component-pulley-01": { x: 100, y: 450 },
    "component-conveyor-01": { x: 500, y: 450 },
  },
});

export const machineFixtures = [conveyorMachine];
