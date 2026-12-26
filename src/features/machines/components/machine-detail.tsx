"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Background,
  Controls,
  MarkerType,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  type Connection as FlowConnection,
  type Edge,
  type EdgeChange,
  type EdgeChangeset,
} from "@xyflow/react";
import { cn } from "@/lib/cn";
import { componentSchema } from "../domain/schemas";
import { componentTypes, createComponent } from "../domain/component-factory";
import type { Component, ComponentType, Machine } from "../domain/types";
import { useMachineStore } from "../state/machine-store";
import { ComponentIcon, ComponentNode, type MachineFlowNode } from "./component-node";

interface MachineDetailProps {
  machine: Machine;
}

const nodeTypes = { machineComponent: ComponentNode };

const componentLibrary: Record<ComponentType, { name: string; description: string }> = {
  motor: { name: "Electric Motor", description: "Rotary power source" },
  gearbox: { name: "Gearbox", description: "Speed and torque transmission" },
  shaft: { name: "Shaft", description: "Rotating power transmission" },
  bearing: { name: "Bearing", description: "Rotating shaft support" },
  pulley: { name: "Pulley", description: "Belt drive or redirection" },
  conveyor: { name: "Conveyor", description: "Continuous material transport" },
};

function formatLabel(value: string): string {
  return value.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase());
}

function defaultPosition(index: number): { x: number; y: number } {
  return { x: 100 + (index % 2) * 300, y: 70 + Math.floor(index / 2) * 190 };
}

function createNodes(machine: Machine): MachineFlowNode[] {
  return machine.components.map((component, index) => ({
    id: component.id,
    type: "machineComponent",
    position: machine.diagramPositions?.[component.id] ?? defaultPosition(index),
    data: { component },
  }));
}

function createEdges(machine: Machine): Edge[] {
  return machine.connections.map((connection) => ({
    id: connection.id,
    source: connection.sourceComponentId,
    target: connection.targetComponentId,
    type: "smoothstep",
    label: connection.connectionType,
    markerEnd: { type: MarkerType.ArrowClosed, color: connection.connectionType === "electrical" ? "#d97706" : "#475569" },
    style: {
      stroke: connection.connectionType === "electrical" ? "#d97706" : "#475569",
      strokeWidth: 2,
      strokeDasharray: connection.connectionType === "electrical" ? "6 4" : undefined,
    },
    labelStyle: { fill: "#475569", fontSize: 11, fontWeight: 500 },
    labelBgStyle: { fill: "#f8fafc", fillOpacity: 0.95 },
    labelBgPadding: [5, 3] as [number, number],
    labelBgBorderRadius: 4,
  }));
}

function applyVisualEdgeChanges(edges: Edge[], changes: EdgeChange<Edge>[]): Edge[] {
  return changes.reduce((currentEdges, change) => {
    switch (change.type) {
      case "select":
        return currentEdges.map((edge) =>
          edge.id === change.id ? { ...edge, selected: change.selected } : edge,
        );
      case "add": {
        if (currentEdges.some((edge) => edge.id === change.item.id)) {
          return currentEdges;
        }
        const nextEdges = [...currentEdges];
        nextEdges.splice(change.index ?? nextEdges.length, 0, change.item);
        return nextEdges;
      }
      case "replace":
        return currentEdges.map((edge) => (edge.id === change.id ? change.item : edge));
      case "update":
        return currentEdges.map((edge) =>
          edge.id === change.id ? { ...edge, ...change.item, id: edge.id } : edge,
        );
      case "data":
        return currentEdges.map((edge) =>
          edge.id === change.id
            ? {
                ...edge,
                data: change.replace ? change.data : { ...edge.data, ...change.data },
              }
            : edge,
        );
      case "remove":
        return currentEdges;
    }
  }, edges);
}

export function MachineDetail(props: MachineDetailProps) {
  return (
    <ReactFlowProvider>
      <MachineWorkspace machine={props.machine} />
    </ReactFlowProvider>
  );
}

function MachineWorkspace(props: MachineDetailProps) {
  const machine = props.machine;
  const addComponent = useMachineStore((state) => state.addComponent);
  const addConnection = useMachineStore((state) => state.addConnection);
  const removeConnection = useMachineStore((state) => state.removeConnection);
  const removeComponent = useMachineStore((state) => state.removeComponent);
  const updateComponent = useMachineStore((state) => state.updateComponent);
  const updateDiagramPosition = useMachineStore((state) => state.updateDiagramPosition);
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(null);
  const [connectionError, setConnectionError] = useState("");
  const [componentError, setComponentError] = useState("");
  const [nodes, setNodes, onNodesChange] = useNodesState<MachineFlowNode>(createNodes(machine));
  const [edges, setEdges] = useEdgesState<Edge>(createEdges(machine));

  const sourceNodes = useMemo(() => createNodes(machine), [machine]);
  const sourceEdges = useMemo(() => createEdges(machine), [machine]);
  const selectedComponent = machine.components.find((component) => component.id === selectedComponentId);

  useEffect(() => {
    setNodes(sourceNodes);
  }, [setNodes, sourceNodes]);

  useEffect(() => {
    setEdges(sourceEdges);
  }, [setEdges, sourceEdges]);

  const handleConnect = useCallback(
    (connection: FlowConnection) => {
      const sourceComponentId = connection.source ?? "";
      const targetComponentId = connection.target ?? "";

      try {
        addConnection(machine.id, {
          id: crypto.randomUUID(),
          sourceComponentId,
          targetComponentId,
          connectionType: "mechanical",
          parameters: {},
        });
        setConnectionError("");
      } catch (error) {
        setConnectionError(error instanceof Error ? error.message : "The connection could not be created.");
      }
    },
    [addConnection, machine.id],
  );

  const handleEdgesChange = useCallback(
    (changes: EdgeChangeset<Edge>) => {
      const edgeChanges = changes.toArray();
      const removedConnectionIds = new Set(
        edgeChanges.filter((change) => change.type === "remove").map((change) => change.id),
      );

      try {
        for (const connectionId of removedConnectionIds) {
          removeConnection(machine.id, connectionId);
        }
        setConnectionError("");
      } catch (error) {
        setConnectionError(error instanceof Error ? error.message : "The connection could not be removed.");
      }

      const visualChanges = edgeChanges.filter((change) => change.type !== "remove");
      setEdges((currentEdges) => applyVisualEdgeChanges(currentEdges, visualChanges));
    },
    [machine.id, removeConnection, setEdges],
  );

  function handleAddComponent(type: ComponentType) {
    const name = componentLibrary[type].name;
    const component = createComponent(type, name, crypto.randomUUID());

    try {
      addComponent(machine.id, component);
      setSelectedComponentId(component.id);
      setComponentError("");
    } catch (error) {
      setComponentError(error instanceof Error ? error.message : "The component could not be added.");
    }
  }

  function handleNodeDragStop(_event: MouseEvent | TouchEvent, node: MachineFlowNode) {
    try {
      updateDiagramPosition(machine.id, node.id, node.position);
    } catch (error) {
      setConnectionError(error instanceof Error ? error.message : "The node position could not be saved.");
    }
  }

  function handleDeleteComponent() {
    if (!selectedComponent || !window.confirm(`Delete "${selectedComponent.name}" and its connections?`)) {
      return;
    }

    try {
      removeComponent(machine.id, selectedComponent.id);
      setSelectedComponentId(null);
      setComponentError("");
      setConnectionError("");
    } catch (error) {
      setComponentError(error instanceof Error ? error.message : "The component could not be deleted.");
    }
  }

  function handleSaveComponent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedComponent) {
      return;
    }

    const formData = new FormData(event.currentTarget);
    const specifications = Object.fromEntries(
      Object.entries(selectedComponent.specifications).map(([key, currentValue]) => {
        const value = formData.get(`specification-${key}`);
        return [key, typeof currentValue === "number" ? Number(value) : String(value ?? "")];
      }),
    );
    const candidate = {
      ...selectedComponent,
      name: String(formData.get("componentName") ?? "").trim(),
      manufacturer: String(formData.get("manufacturer") ?? "").trim() || undefined,
      model: String(formData.get("model") ?? "").trim() || undefined,
      specifications,
    };
    const parsedComponent = componentSchema.safeParse(candidate);

    if (!parsedComponent.success) {
      setComponentError(parsedComponent.error.issues[0]?.message ?? "Check the component details.");
      return;
    }

    try {
      updateComponent(machine.id, parsedComponent.data);
      setComponentError("");
    } catch (error) {
      setComponentError(error instanceof Error ? error.message : "The component could not be updated.");
    }
  }

  return (
    <div className="space-y-5">
      <section className="panel">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link className="eyebrow-link" href="/machines">← All machines</Link>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">{machine.name}</h1>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">
              {machine.description || "Configure components and physical connections in the engineering schematic."}
            </p>
          </div>
          <div className="flex gap-2">
            <span className="status-pill">{machine.components.length} components</span>
            <span className="type-pill">{machine.connections.length} connections</span>
          </div>
        </div>
      </section>

      <section className="grid min-h-[760px] gap-4 xl:grid-cols-[240px_minmax(400px,1fr)_300px]">
        <aside className="panel order-2 space-y-4 xl:order-1">
          <div>
            <p className="eyebrow">Component library</p>
            <h2 className="section-title">Add equipment</h2>
            <p className="mt-1 text-xs leading-5 text-slate-500">Select a component to add it to this machine.</p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
            {componentTypes.map((type) => (
              <button
                aria-label={`Add ${componentLibrary[type].name}`}
                className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 text-left transition-colors hover:border-blue-300 hover:bg-blue-50/50 focus-visible:outline-2 focus-visible:outline-blue-700"
                key={type}
                onClick={() => handleAddComponent(type)}
                title={`Add ${componentLibrary[type].name} to this machine`}
                type="button"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-700">
                  <ComponentIcon className="size-6" type={type} />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-slate-800">{componentLibrary[type].name}</span>
                  <span className="mt-0.5 block text-xs leading-4 text-slate-500">{componentLibrary[type].description}</span>
                </span>
                <span aria-hidden="true" className="ml-auto text-lg text-slate-400">+</span>
              </button>
            ))}
          </div>
          {componentError ? <p className="text-sm text-rose-700" role="alert">{componentError}</p> : null}
          <div className="rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-500">
            Drag nodes from the diagram handles to define directional connections.
          </div>
        </aside>

        <section className="order-1 flex min-h-[600px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm xl:order-2">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
            <div>
              <p className="eyebrow">Machine configuration</p>
              <h2 className="text-base font-semibold text-slate-900">Engineering schematic</h2>
            </div>
            <span className="text-xs text-slate-500">Drag to arrange · scroll to zoom</span>
          </div>
          {connectionError ? (
            <p className="border-b border-rose-100 bg-rose-50 px-4 py-2 text-sm text-rose-700" role="alert">
              {connectionError}
            </p>
          ) : null}
          <div className="relative min-h-[560px] flex-1">
            {nodes.length ? (
              <ReactFlow<MachineFlowNode>
                edges={edges}
                fitView
                fitViewOptions={{ padding: 0.25 }}
                isValidConnection={(connection) => {
                  const componentIds = new Set(machine.components.map((component) => component.id));
                  return Boolean(
                    connection.source &&
                    connection.target &&
                    connection.source !== connection.target &&
                    componentIds.has(connection.source) &&
                    componentIds.has(connection.target) &&
                    !machine.connections.some(
                      (item) =>
                        item.sourceComponentId === connection.source &&
                        item.targetComponentId === connection.target,
                    ),
                  );
                }}
                deleteKeyCode={null}
                nodeTypes={nodeTypes}
                nodes={nodes}
                onConnect={handleConnect}
                onEdgesChange={handleEdgesChange}
                onNodeClick={(_event, node) => setSelectedComponentId(node.id)}
                onNodeDragStop={handleNodeDragStop}
                onNodesChange={onNodesChange}
                proOptions={{ hideAttribution: false }}
              >
                <Background color="#cbd5e1" gap={22} size={1} />
                <Controls position="bottom-left" showInteractive={false} />
                <MiniMap
                  maskColor="rgba(241, 245, 249, 0.7)"
                  nodeColor={(node) => {
                    const colors: Record<Component["type"], string> = {
                      motor: "#f59e0b",
                      gearbox: "#8b5cf6",
                      shaft: "#64748b",
                      bearing: "#06b6d4",
                      pulley: "#f97316",
                      conveyor: "#10b981",
                    };
                    const component = machine.components.find((item) => item.id === node.id);
                    return component ? colors[component.type] : "#94a3b8";
                  }}
                  pannable
                  position="bottom-right"
                  zoomable
                />
              </ReactFlow>
            ) : (
              <div className="absolute inset-0 grid place-items-center p-8">
                <div className="max-w-xs text-center">
                  <span className="mx-auto grid size-12 place-items-center rounded-xl bg-blue-50 text-xl text-blue-700">⌘</span>
                  <h3 className="mt-4 font-semibold text-slate-900">Schematic is empty</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-500">Choose a component from the library to begin building this machine.</p>
                </div>
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-slate-200 px-4 py-2.5 text-xs text-slate-500">
            <span className="flex items-center gap-2"><span className="h-0.5 w-5 bg-slate-600" /> Mechanical</span>
            <span className="flex items-center gap-2"><span className="w-5 border-t-2 border-dashed border-amber-600" /> Electrical</span>
            <span>{machine.connections.length} linked components</span>
          </div>
        </section>

        <aside className="panel order-3">
          <p className="eyebrow">Component inspector</p>
          {selectedComponent ? (
            <form className="mt-1 space-y-4" key={selectedComponent.id} onSubmit={handleSaveComponent}>
              <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
                <span className="grid size-11 place-items-center rounded-lg bg-blue-50 text-blue-700">
                  <ComponentIcon className="size-7" type={selectedComponent.type} />
                </span>
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-semibold text-slate-900">{selectedComponent.name}</h2>
                  <p className="text-xs capitalize text-slate-500">{selectedComponent.type}</p>
                </div>
              </div>
              <div>
                <label className="field-label" htmlFor="componentName">Component name</label>
                <input className="field-input" defaultValue={selectedComponent.name} id="componentName" name="componentName" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="field-label" htmlFor="manufacturer">Manufacturer</label>
                  <input className="field-input" defaultValue={selectedComponent.manufacturer ?? ""} id="manufacturer" name="manufacturer" />
                </div>
                <div>
                  <label className="field-label" htmlFor="model">Model</label>
                  <input className="field-input" defaultValue={selectedComponent.model ?? ""} id="model" name="model" />
                </div>
              </div>
              <div>
                <h3 className="mb-3 border-b border-slate-200 pb-2 text-sm font-semibold text-slate-800">Technical specifications</h3>
                <div className="space-y-3">
                  {Object.entries(selectedComponent.specifications).map(([key, value]) => (
                    <div key={key}>
                      <label className="field-label" htmlFor={`specification-${key}`}>{formatLabel(key)}</label>
                      <div className="relative">
                        <input
                          className={cn("field-input", typeof value === "number" ? "pr-14" : "")}
                          defaultValue={value}
                          id={`specification-${key}`}
                          min={typeof value === "number" ? "0" : undefined}
                          name={`specification-${key}`}
                          required
                          step={typeof value === "number" ? "any" : undefined}
                          type={typeof value === "number" ? "number" : "text"}
                        />
                        {typeof value === "number" ? (
                          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                            {key.endsWith("Mm") ? "mm" : key.endsWith("Rpm") ? "rpm" : key.endsWith("Kw") ? "kW" : key.endsWith("V") ? "V" : key.endsWith("KN") ? "kN" : key.endsWith("Nm") ? "Nm" : key.endsWith("MPerSec") ? "m/s" : ""}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="mb-2 text-sm font-semibold text-slate-800">Connections</h3>
                {machine.connections.some(
                  (connection) =>
                    connection.sourceComponentId === selectedComponent.id ||
                    connection.targetComponentId === selectedComponent.id,
                ) ? (
                  <ul className="space-y-2">
                    {machine.connections
                      .filter(
                        (connection) =>
                          connection.sourceComponentId === selectedComponent.id ||
                          connection.targetComponentId === selectedComponent.id,
                      )
                      .map((connection) => {
                        const isSource = connection.sourceComponentId === selectedComponent.id;
                        const otherId = isSource ? connection.targetComponentId : connection.sourceComponentId;
                        const other = machine.components.find((component) => component.id === otherId);
                        return (
                          <li className="rounded-lg bg-slate-50 px-3 py-2 text-xs" key={connection.id}>
                            <span className="block font-medium text-slate-700">
                              {isSource ? "To" : "From"} {other?.name ?? "Unknown component"}
                            </span>
                            <span className="mt-0.5 block capitalize text-slate-500">{connection.connectionType}</span>
                          </li>
                        );
                      })}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-500">No connections defined for this component.</p>
                )}
              </div>
              {componentError ? <p className="text-sm text-rose-700" role="alert">{componentError}</p> : null}
              <button className="button-primary w-full" type="submit">Save component</button>
              <button
                className="w-full rounded-lg border border-rose-200 px-4 py-2 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
                onClick={handleDeleteComponent}
                type="button"
              >
                Delete component
              </button>
            </form>
          ) : (
            <div className="mt-8 rounded-lg bg-slate-50 px-4 py-7 text-center">
              <h2 className="text-sm font-semibold text-slate-800">No component selected</h2>
              <p className="mt-2 text-xs leading-5 text-slate-500">Select a node in the schematic to inspect and edit its details.</p>
            </div>
          )}
        </aside>
      </section>
    </div>
  );
}
