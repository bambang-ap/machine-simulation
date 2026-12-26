"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { machineDraftSchema } from "../domain/schemas";
import { useMachineStore } from "../state/machine-store";

export function MachineForm() {
  const router = useRouter();
  const createMachine = useMachineStore((state) => state.createMachine);
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const draft = machineDraftSchema.safeParse({
      name: formData.get("name"),
      description: formData.get("description") ?? "",
    });

    if (!draft.success) {
      setError(draft.error.issues[0]?.message ?? "Check the machine details and try again.");
      return;
    }

    const machine = createMachine(draft.data.name, draft.data.description);
    router.push(`/machines/${machine.id}`);
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div>
        <label className="field-label" htmlFor="name">Machine name</label>
        <input className="field-input" id="name" name="name" placeholder="e.g. Assembly line press" required />
      </div>
      <div>
        <label className="field-label" htmlFor="description">Description</label>
        <textarea className="field-input min-h-32 resize-y" id="description" name="description" placeholder="Purpose, location, or operating context" />
      </div>
      {error ? <p className="text-sm text-rose-700" role="alert">{error}</p> : null}
      <div className="flex flex-wrap gap-3">
        <button className="button-primary" type="submit">Create machine</button>
        <button className="button-secondary" type="button" onClick={() => router.push("/machines")}>Cancel</button>
      </div>
    </form>
  );
}
