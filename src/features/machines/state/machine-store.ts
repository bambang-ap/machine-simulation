"use client";

import { create } from "zustand";
import { addComponentToMachine, addConnectionToMachine, createMachine } from "../domain/machine-operations";
import { machineFixtures } from "../domain/fixtures";
import type { Component, Connection, Machine } from "../domain/types";

interface MachineStore {
  machines: Machine[];
  createMachine: (name: string, description: string) => Machine;
  addComponent: (machineId: string, component: Component) => void;
  addConnection: (machineId: string, connection: Connection) => void;
}

export const useMachineStore = create<MachineStore>()((set, get) => ({
  machines: machineFixtures,
  createMachine: (name, description) => {
    const machine = createMachine(name, description, crypto.randomUUID(), new Date().toISOString());
    set((state) => ({ machines: [...state.machines, machine] }));
    return machine;
  },
  addComponent: (machineId, component) => {
    const machine = get().machines.find((item) => item.id === machineId);
    if (!machine) {
      throw new Error(`Machine "${machineId}" was not found.`);
    }

    const updatedMachine = addComponentToMachine(machine, component, new Date().toISOString());
    set((state) => ({
      machines: state.machines.map((item) => (item.id === machineId ? updatedMachine : item)),
    }));
  },
  addConnection: (machineId, connection) => {
    const machine = get().machines.find((item) => item.id === machineId);
    if (!machine) {
      throw new Error(`Machine "${machineId}" was not found.`);
    }

    const updatedMachine = addConnectionToMachine(machine, connection, new Date().toISOString());
    set((state) => ({
      machines: state.machines.map((item) => (item.id === machineId ? updatedMachine : item)),
    }));
  },
}));
