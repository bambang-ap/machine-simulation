"use client";

import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import { cn } from "@/lib/cn";
import type { Component } from "../domain/types";

export interface ComponentNodeData extends Record<string, unknown> {
  component: Component;
}

export type MachineFlowNode = Node<ComponentNodeData, "machineComponent">;

export function ComponentIcon(props: { type: Component["type"]; className?: string }) {
  const iconColor = "currentColor";

  return (
    <svg
      aria-hidden="true"
      className={props.className}
      fill="none"
      viewBox="0 0 32 32"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g
        stroke={iconColor}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      >
        {props.type === "motor" ? (
          <>
            <rect height="17" rx="4" width="19" x="6" y="7.5" />
            <path d="M25 12h3v8h-3M10 11v10m4-10v10m4-10v10M13 4v3m6-3v3M13 24v4m6-4v4" />
          </>
        ) : null}
        {props.type === "gearbox" ? (
          <>
            <path d="M8 9h16v14H8zM4 13h4m16 0h4M4 19h4m16 0h4M12 6v3m8-3v3m-8 14v3m8-3v3" />
            <circle cx="16" cy="16" r="4" />
          </>
        ) : null}
        {props.type === "shaft" ? (
          <>
            <path d="M4 13h5v-3h14v3h5v6h-5v3H9v-3H4zM11 13v6m10-6v6" />
            <path d="M2 16h2m24 0h2" />
          </>
        ) : null}
        {props.type === "bearing" ? (
          <>
            <path d="M7 8h18v16H7z" />
            <circle cx="16" cy="16" r="5" />
            <path d="M4 12h3m18 0h3M4 20h3m18 0h3" />
          </>
        ) : null}
        {props.type === "pulley" ? (
          <>
            <circle cx="16" cy="16" r="11" />
            <circle cx="16" cy="16" r="4" />
            <path d="M16 5v7m0 8v7M5 16h7m8 0h7" />
          </>
        ) : null}
        {props.type === "conveyor" ? (
          <>
            <path d="M5 13h22l-3 7H8z" />
            <circle cx="10" cy="23" r="2" />
            <circle cx="22" cy="23" r="2" />
            <path d="M8 10h16m-12 3v7m7-7v7" />
          </>
        ) : null}
      </g>
    </svg>
  );
}

export function ComponentNode(props: NodeProps<MachineFlowNode>) {
  const component = props.data.component;
  const iconStyles: Record<Component["type"], string> = {
    motor: "bg-amber-50 text-amber-700",
    gearbox: "bg-violet-50 text-violet-700",
    shaft: "bg-slate-100 text-slate-700",
    bearing: "bg-cyan-50 text-cyan-700",
    pulley: "bg-orange-50 text-orange-700",
    conveyor: "bg-emerald-50 text-emerald-700",
  };
  const specifications = Object.entries(component.specifications).slice(0, 2);

  return (
    <div
      className={cn(
        "w-56 rounded-xl border bg-white shadow-md transition-shadow",
        props.selected
          ? "border-blue-600 ring-2 ring-blue-200 shadow-lg"
          : "border-slate-300 hover:shadow-lg",
      )}
    >
      <Handle
        className="!size-2.5 !border-2 !border-white !bg-blue-600"
        position={Position.Top}
        type="target"
      />
      <div className="flex items-center gap-3 px-3.5 py-3">
        <span className={cn("grid size-10 shrink-0 place-items-center rounded-lg", iconStyles[component.type])}>
          <ComponentIcon className="size-6" type={component.type} />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900">{component.name}</p>
          <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wide text-slate-500">
            {component.type}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 border-t border-slate-100 px-3.5 py-2.5">
        {specifications.map(([key, value]) => (
          <div className="min-w-0" key={key}>
            <p className="truncate text-[10px] capitalize text-slate-400">
              {key.replace(/([A-Z])/g, " $1")}
            </p>
            <p className="truncate text-xs font-medium text-slate-700">{value}</p>
          </div>
        ))}
      </div>
      <Handle
        className="!size-2.5 !border-2 !border-white !bg-blue-600"
        position={Position.Bottom}
        type="source"
      />
    </div>
  );
}
