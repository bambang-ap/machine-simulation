"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { MachineDetail } from "@/features/machines/components/machine-detail";
import { useMachineStore } from "@/features/machines/state/machine-store";

export default function MachinePage() {
  const params = useParams<{ id: string }>();
  const machine = useMachineStore((state) => state.machines.find((item) => item.id === params.id));

  if (!machine) {
    return (
      <div className="empty-panel mx-auto max-w-xl">
        <h1 className="text-lg font-semibold text-slate-900">Machine not found</h1>
        <p className="mt-2">This machine may not be available in the current in-memory workspace.</p>
        <Link className="button-primary mt-5" href="/machines">Back to machines</Link>
      </div>
    );
  }

  return <MachineDetail machine={machine} />;
}
