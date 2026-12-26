"use client";

import Link from "next/link";
import { useMachineStore } from "@/features/machines/state/machine-store";

export default function MachinesPage() {
  const machines = useMachineStore((state) => state.machines);

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Engineering workspace</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Machines</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">Manage machine configurations, components, and physical connections in one place.</p>
        </div>
        <Link className="button-primary" href="/machines/new">Create machine</Link>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-700">Machine register</h2>
          <span className="text-sm text-slate-500">{machines.length} {machines.length === 1 ? "machine" : "machines"}</span>
        </div>
        {machines.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {machines.map((machine) => (
              <Link className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-blue-300" href={`/machines/${machine.id}`} key={machine.id}>
                <div className="flex items-start justify-between gap-3">
                  <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-blue-50 text-sm font-semibold text-blue-700">M</div>
                  <span className="status-pill">Draft</span>
                </div>
                <h3 className="mt-5 font-semibold text-slate-950 group-hover:text-blue-700">{machine.name}</h3>
                <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">{machine.description || "No description provided."}</p>
                <div className="mt-5 flex items-center gap-4 border-t border-slate-100 pt-4 text-xs text-slate-500">
                  <span>{machine.components.length} components</span><span>{machine.connections.length} connections</span>
                </div>
                <p className="mt-3 text-xs text-slate-400">Updated {new Date(machine.updatedAt).toLocaleDateString()}</p>
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty-panel">
            <p className="font-medium text-slate-700">No machines have been configured yet.</p>
            <p className="mt-1">Create a machine to start mapping its components and connections.</p>
          </div>
        )}
      </section>
    </div>
  );
}
