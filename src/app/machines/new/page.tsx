import Link from "next/link";
import { MachineForm } from "@/features/machines/components/machine-form";

export default function NewMachinePage() {
  return (
    <div className="mx-auto max-w-2xl space-y-7">
      <div>
        <Link className="eyebrow-link" href="/machines">← All machines</Link>
        <p className="eyebrow mt-5">Machine register</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Create a machine</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">Start with the machine identity. You can add components and connections on its configuration page.</p>
      </div>
      <section className="panel">
        <MachineForm />
      </section>
    </div>
  );
}
