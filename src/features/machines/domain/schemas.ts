import { z } from "zod";
import type { Component, Connection, Machine, Simulation } from "./types";

const metadataValueSchema = z.union([z.string(), z.number(), z.boolean(), z.null()]);
const metadataSchema = z.record(z.string(), metadataValueSchema);
const componentBaseShape = {
  id: z.string().min(1),
  name: z.string().trim().min(1),
  manufacturer: z.string().optional(),
  model: z.string().optional(),
  metadata: metadataSchema,
};

const motorComponentSchema = z.object({
  ...componentBaseShape,
  type: z.literal("motor"),
  specifications: z.object({
    powerKw: z.number().positive(),
    voltageV: z.number().positive(),
    speedRpm: z.number().positive(),
  }),
});

const gearboxComponentSchema = z.object({
  ...componentBaseShape,
  type: z.literal("gearbox"),
  specifications: z.object({
    ratio: z.number().positive(),
    inputSpeedRpm: z.number().positive(),
    outputTorqueNm: z.number().positive(),
  }),
});

const shaftComponentSchema = z.object({
  ...componentBaseShape,
  type: z.literal("shaft"),
  specifications: z.object({
    diameterMm: z.number().positive(),
    lengthMm: z.number().positive(),
    material: z.string().min(1),
  }),
});

const bearingComponentSchema = z.object({
  ...componentBaseShape,
  type: z.literal("bearing"),
  specifications: z.object({
    boreMm: z.number().positive(),
    outerDiameterMm: z.number().positive(),
    loadRatingKN: z.number().positive(),
  }),
});

const pulleyComponentSchema = z.object({
  ...componentBaseShape,
  type: z.literal("pulley"),
  specifications: z.object({
    diameterMm: z.number().positive(),
    widthMm: z.number().positive(),
    material: z.string().min(1),
  }),
});

const conveyorComponentSchema = z.object({
  ...componentBaseShape,
  type: z.literal("conveyor"),
  specifications: z.object({
    beltWidthMm: z.number().positive(),
    lengthMm: z.number().positive(),
    speedMPerSec: z.number().positive(),
  }),
});

export const componentSchema: z.ZodType<Component> = z.discriminatedUnion("type", [
  motorComponentSchema,
  gearboxComponentSchema,
  shaftComponentSchema,
  bearingComponentSchema,
  pulleyComponentSchema,
  conveyorComponentSchema,
]);

export const connectionSchema: z.ZodType<Connection> = z.object({
  id: z.string().min(1),
  sourceComponentId: z.string().min(1),
  targetComponentId: z.string().min(1),
  connectionType: z.string().trim().min(1),
  parameters: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])),
});

export const machineSchema: z.ZodType<Machine> = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1),
  description: z.string(),
  components: z.array(componentSchema),
  connections: z.array(connectionSchema),
  diagramPositions: z.record(z.string(), z.object({ x: z.number(), y: z.number() })).optional(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const simulationSchema: z.ZodType<Simulation> = z.object({
  id: z.string().min(1),
  machineId: z.string().min(1),
  operatingConditions: z.record(z.string(), z.union([z.number(), z.string(), z.boolean()])),
  status: z.enum(["configured", "running", "completed", "failed"]),
  results: z
    .object({
      summary: z.string().optional(),
      metrics: z.record(z.string(), z.number()),
    })
    .optional(),
  createdAt: z.iso.datetime(),
});

export const machineDraftSchema = z.object({
  name: z.string().trim().min(1, "Enter a machine name."),
  description: z.string().trim(),
});
