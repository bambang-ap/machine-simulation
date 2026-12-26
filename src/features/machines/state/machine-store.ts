"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  addComponentToMachine,
  addConnectionToMachine,
  createMachine,
  removeComponentFromMachine,
  removeConnectionFromMachine,
  updateComponentInMachine,
  updateDiagramPosition,
} from "../domain/machine-operations";
import { machineFixtures } from "../domain/fixtures";
import type { Component, Connection, DiagramPosition, Machine } from "../domain/types";

interface MachineStore {
  machines: Machine[];
  createMachine: (name: string, description: string) => Machine;
  addComponent: (machineId: string, component: Component) => void;
  addConnection: (machineId: string, connection: Connection) => void;
  removeConnection: (machineId: string, connectionId: string) => void;
  removeComponent: (machineId: string, componentId: string) => void;
  updateComponent: (machineId: string, component: Component) => void;
  updateDiagramPosition: (machineId: string, componentId: string, position: DiagramPosition) => void;
}

function replaceMachine(machines: Machine[], machineId: string, updatedMachine: Machine): Machine[] {
  return machines.map((machine) => (machine.id === machineId ? updatedMachine : machine));
}

function findMachine(machines: Machine[], machineId: string): Machine {
  const machine = machines.find((item) => item.id === machineId);
  if (!machine) {
    throw new Error(`Machine "${machineId}" was not found.`);
  }
  return machine;
}

export const useMachineStore = create<MachineStore>()(
  persist(
    (set, get) => ({
      machines: machineFixtures,
      createMachine: (name, description) => {
        const machine = createMachine(name, description, crypto.randomUUID(), new Date().toISOString());
        set((state) => ({ machines: [...state.machines, machine] }));
        return machine;
      },
      addComponent: (machineId, component) => {
        const machine = findMachine(get().machines, machineId);
        const updatedMachine = addComponentToMachine(machine, component, new Date().toISOString());
        set((state) => ({ machines: replaceMachine(state.machines, machineId, updatedMachine) }));
      },
      addConnection: (machineId, connection) => {
        const machine = findMachine(get().machines, machineId);
        const updatedMachine = addConnectionToMachine(machine, connection, new Date().toISOString());
        set((state) => ({ machines: replaceMachine(state.machines, machineId, updatedMachine) }));
      },
      removeConnection: (machineId, connectionId) => {
        const machine = findMachine(get().machines, machineId);
        const updatedMachine = removeConnectionFromMachine(
          machine,
          connectionId,
          new Date().toISOString(),
        );
        set((state) => ({ machines: replaceMachine(state.machines, machineId, updatedMachine) }));
      },
      removeComponent: (machineId, componentId) => {
        const machine = findMachine(get().machines, machineId);
        const updatedMachine = removeComponentFromMachine(
          machine,
          componentId,
          new Date().toISOString(),
        );
        set((state) => ({ machines: replaceMachine(state.machines, machineId, updatedMachine) }));
      },
      updateComponent: (machineId, component) => {
        const machine = findMachine(get().machines, machineId);
        const updatedMachine = updateComponentInMachine(machine, component, new Date().toISOString());
        set((state) => ({ machines: replaceMachine(state.machines, machineId, updatedMachine) }));
      },
      updateDiagramPosition: (machineId, componentId, position) => {
        const machine = findMachine(get().machines, machineId);
        const updatedMachine = updateDiagramPosition(machine, componentId, position);
        set((state) => ({ machines: replaceMachine(state.machines, machineId, updatedMachine) }));
      },
    }),
    {
      name: "machinesim-machines",
      skipHydration: true,
      partialize: (state) => ({ machines: state.machines }),
    },
  ),
);
