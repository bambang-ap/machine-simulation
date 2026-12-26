import { componentSchema, connectionSchema, machineSchema } from "./schemas";
import type { Component, Connection, DiagramPosition, Machine } from "./types";

export function createMachine(
  name: string,
  description: string,
  id: string,
  timestamp: string,
): Machine {
  return machineSchema.parse({
    id,
    name,
    description,
    components: [],
    connections: [],
    createdAt: timestamp,
    updatedAt: timestamp,
  });
}

export function addComponentToMachine(
  machine: Machine,
  component: Component,
  timestamp: string,
): Machine {
  const validatedComponent = componentSchema.parse(component);
  if (machine.components.some((item) => item.id === validatedComponent.id)) {
    throw new Error(`Component "${validatedComponent.id}" already exists in this machine.`);
  }

  return machineSchema.parse({
    ...machine,
    components: [...machine.components, validatedComponent],
    updatedAt: timestamp,
  });
}

export function addConnectionToMachine(
  machine: Machine,
  connection: Connection,
  timestamp: string,
): Machine {
  const validatedConnection = connectionSchema.parse(connection);
  const componentIds = new Set(machine.components.map((component) => component.id));

  if (
    !componentIds.has(validatedConnection.sourceComponentId) ||
    !componentIds.has(validatedConnection.targetComponentId)
  ) {
    throw new Error("Both ends of a connection must reference components in this machine.");
  }
  if (validatedConnection.sourceComponentId === validatedConnection.targetComponentId) {
    throw new Error("A component cannot be connected to itself.");
  }
  if (machine.connections.some((item) => item.id === validatedConnection.id)) {
    throw new Error(`Connection "${validatedConnection.id}" already exists in this machine.`);
  }

  return machineSchema.parse({
    ...machine,
    connections: [...machine.connections, validatedConnection],
    updatedAt: timestamp,
  });
}

export function updateComponentInMachine(
  machine: Machine,
  component: Component,
  timestamp: string,
): Machine {
  const validatedComponent = componentSchema.parse(component);
  if (!machine.components.some((item) => item.id === validatedComponent.id)) {
    throw new Error(`Component "${validatedComponent.id}" was not found in this machine.`);
  }

  return machineSchema.parse({
    ...machine,
    components: machine.components.map((item) =>
      item.id === validatedComponent.id ? validatedComponent : item,
    ),
    updatedAt: timestamp,
  });
}

export function updateDiagramPosition(
  machine: Machine,
  componentId: string,
  position: DiagramPosition,
): Machine {
  if (!machine.components.some((item) => item.id === componentId)) {
    throw new Error(`Component "${componentId}" was not found in this machine.`);
  }

  return machineSchema.parse({
    ...machine,
    diagramPositions: {
      ...machine.diagramPositions,
      [componentId]: { x: position.x, y: position.y },
    },
  });
}
