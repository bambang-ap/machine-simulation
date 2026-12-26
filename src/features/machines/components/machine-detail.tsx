"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { componentTypes, createComponent } from "../domain/component-factory";
import type { ComponentType, Machine } from "../domain/types";
import { useMachineStore } from "../state/machine-store";

interface MachineDetailProps {
  machine: Machine;
}

function formatComponentType(type: ComponentType): string {
  return type.charAt(0).toUpperCase() + type.slice(1);
}

export function MachineDetail({ machine }: MachineDetailProps) {
  const addComponent = useMachineStore((state) => state.addComponent);
  const addConnection = useMachineStore((state) => state.addConnection);
  const [componentError, setComponentError] = useState("");
  const [connectionError, setConnectionError] = useState("");

  function handleAddComponent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("componentName") ?? "").trim();
    const type = String(formData.get("componentType") ?? "") as ComponentType;

    if (!name || !componentTypes.includes(type)) {
      setComponentError("Enter a name and select a valid component type.");
      return;
    }

    try {
      addComponent(machine.id, createComponent(type, name, crypto.randomUUID()));
      setComponentError("");
      form.reset();
    } catch (error) {
      setComponentError(error instanceof Error ? error.message : "The component could not be added.");
    }
  }

  function handleAddConnection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const sourceComponentId = String(formData.get("sourceComponentId") ?? "");
    const targetComponentId = String(formData.get("targetComponentId") ?? "");
    const connectionType = String(formData.get("connectionType") ?? "");

    try {
      addConnection(machine.id, {
        id: crypto.randomUUID(),
        sourceComponentId,
        targetComponentId,
        connectionType,
        parameters: {},
      });
      setConnectionError("");
    } catch (error) {
      setConnectionError(error instanceof Error ? error.message : "The connection could not be added.");
    }
  }

  return (
    <div className="space-y-8">
      <section className="panel">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link className="eyebrow-link" href="/machines">← All machines</Link>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">{machine.name}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{machine.description || "No description provided."}</p>
          </div>
          <span className="status-pill">{machine.components.length} components</span>
        </div>
        <div className="mt-6 grid gap-4 border-t border-slate-200 pt-5 text-sm sm:grid-cols-3">
          <div><p className="text-slate-500">Connections</p><p className="mt-1 font-medium text-slate-900">{machine.connections.length}</p></div>
          <div><p className="text-slate-500">Created</p><p className="mt-1 font-medium text-slate-900">{new Date(machine.createdAt).toLocaleDateString()}</p></div>
          <div><p className="text-slate-500">Configuration</p><p className="mt-1 font-medium text-slate-900">Draft</p></div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div><p className="eyebrow">Configuration</p><h2 className="section-title">Components</h2></div>
              <span className="text-sm text-slate-500">{machine.components.length} total</span>
            </div>
            {machine.components.length ? (
              <div className="space-y-3">
                {machine.components.map((component) => (
                  <article className="panel flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between" key={component.id}>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-medium text-slate-950">{component.name}</h3>
                        <span className="type-pill">{component.type}</span>
                      </div>
                      <p className="mt-1 text-sm text-slate-500">
                        {[component.manufacturer, component.model].filter(Boolean).join(" · ") || "No manufacturer details"}
                      </p>
                    </div>
                    <dl className="grid grid-cols-2 gap-x-5 gap-y-2 text-xs text-slate-600 sm:text-right">
                      {Object.entries(component.specifications).map(([key, value]) => (
                        <div key={key}><dt className="capitalize text-slate-400">{key.replace(/([A-Z])/g, " $1")}</dt><dd className="font-medium text-slate-700">{value}</dd></div>
                      ))}
                    </dl>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-panel">No components yet. Add the first item to begin the machine configuration.</div>
            )}
          </div>
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div><p className="eyebrow">Physical relationships</p><h2 className="section-title">Connections</h2></div>
              <span className="text-sm text-slate-500">{machine.connections.length} total</span>
            </div>
            {machine.connections.length ? (
              <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
                {machine.connections.map((connection) => {
                  const source = machine.components.find((item) => item.id === connection.sourceComponentId);
                  const target = machine.components.find((item) => item.id === connection.targetComponentId);
                  return (
                    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3" key={connection.id}>
                      <p className="text-sm font-medium text-slate-800">{source?.name ?? "Unknown"} <span className="mx-2 text-slate-400">→</span>{target?.name ?? "Unknown"}</p>
                      <span className="type-pill">{connection.connectionType}</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="empty-panel">No component connections have been defined.</div>
            )}
          </div>
        </div>

        <aside className="space-y-5">
          <form className="panel space-y-4" onSubmit={handleAddComponent}>
            <div><p className="eyebrow">Configuration</p><h2 className="mt-1 text-lg font-semibold text-slate-900">Add component</h2></div>
            <div>
              <label className="field-label" htmlFor="componentName">Component name</label>
              <input className="field-input" id="componentName" name="componentName" placeholder="e.g. Support bearing" required />
            </div>
            <div>
              <label className="field-label" htmlFor="componentType">Component type</label>
              <select className="field-input" defaultValue="motor" id="componentType" name="componentType">
                {componentTypes.map((type) => <option key={type} value={type}>{formatComponentType(type)}</option>)}
              </select>
            </div>
            <p className="text-xs leading-5 text-slate-500">New components start with typed baseline specifications that can be extended as the configuration evolves.</p>
            {componentError ? <p className="text-sm text-rose-700" role="alert">{componentError}</p> : null}
            <button className="button-primary w-full" type="submit">Add component</button>
          </form>

          <form className="panel space-y-4" onSubmit={handleAddConnection}>
            <div><p className="eyebrow">Configuration</p><h2 className="mt-1 text-lg font-semibold text-slate-900">Define connection</h2></div>
            {machine.components.length >= 2 ? (
              <>
                <div>
                  <label className="field-label" htmlFor="sourceComponentId">From component</label>
                  <select className="field-input" id="sourceComponentId" name="sourceComponentId">
                    {machine.components.map((component) => <option key={component.id} value={component.id}>{component.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="field-label" htmlFor="targetComponentId">To component</label>
                  <select className="field-input" id="targetComponentId" name="targetComponentId">
                    {machine.components.map((component) => <option key={component.id} value={component.id}>{component.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="field-label" htmlFor="connectionType">Connection type</label>
                  <select className="field-input" defaultValue="mechanical" id="connectionType" name="connectionType">
                    <option value="mechanical">Mechanical</option>
                    <option value="electrical">Electrical</option>
                  </select>
                </div>
                {connectionError ? <p className="text-sm text-rose-700" role="alert">{connectionError}</p> : null}
                <button className="button-secondary w-full" type="submit">Add connection</button>
              </>
            ) : (
              <p className="text-sm leading-6 text-slate-500">Add at least two components before defining a connection.</p>
            )}
          </form>
        </aside>
      </section>
    </div>
  );
}
