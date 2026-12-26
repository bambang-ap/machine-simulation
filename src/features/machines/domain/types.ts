export type MetadataValue = string | number | boolean | null;
export type Metadata = Record<string, MetadataValue>;

export interface MotorSpecifications {
  powerKw: number;
  voltageV: number;
  speedRpm: number;
}

export interface GearboxSpecifications {
  ratio: number;
  inputSpeedRpm: number;
  outputTorqueNm: number;
}

export interface ShaftSpecifications {
  diameterMm: number;
  lengthMm: number;
  material: string;
}

export interface BearingSpecifications {
  boreMm: number;
  outerDiameterMm: number;
  loadRatingKN: number;
}

export interface PulleySpecifications {
  diameterMm: number;
  widthMm: number;
  material: string;
}

export interface ConveyorSpecifications {
  beltWidthMm: number;
  lengthMm: number;
  speedMPerSec: number;
}

interface ComponentBase {
  id: string;
  name: string;
  manufacturer?: string;
  model?: string;
  metadata: Metadata;
}

export type Component =
  | (ComponentBase & { type: "motor"; specifications: MotorSpecifications })
  | (ComponentBase & { type: "gearbox"; specifications: GearboxSpecifications })
  | (ComponentBase & { type: "shaft"; specifications: ShaftSpecifications })
  | (ComponentBase & { type: "bearing"; specifications: BearingSpecifications })
  | (ComponentBase & { type: "pulley"; specifications: PulleySpecifications })
  | (ComponentBase & { type: "conveyor"; specifications: ConveyorSpecifications });

export type ComponentType = Component["type"];
export type ConnectionType =
  | "mechanical"
  | "electrical"
  | "hydraulic"
  | "pneumatic"
  | "fluid"
  | (string & {});

export type ConnectionParameter = string | number | boolean;

export interface Connection {
  id: string;
  sourceComponentId: string;
  targetComponentId: string;
  connectionType: ConnectionType;
  parameters: Record<string, ConnectionParameter>;
}

export interface DiagramPosition {
  x: number;
  y: number;
}

export interface Machine {
  id: string;
  name: string;
  description: string;
  components: Component[];
  connections: Connection[];
  diagramPositions?: Record<string, DiagramPosition>;
  createdAt: string;
  updatedAt: string;
}

export type SimulationStatus = "configured" | "running" | "completed" | "failed";

export interface SimulationResults {
  summary?: string;
  metrics: Record<string, number>;
}

export interface Simulation {
  id: string;
  machineId: string;
  operatingConditions: Record<string, number | string | boolean>;
  status: SimulationStatus;
  results?: SimulationResults;
  createdAt: string;
}
