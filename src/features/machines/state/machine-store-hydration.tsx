"use client";

import { useEffect } from "react";
import { useMachineStore } from "./machine-store";

export function MachineStoreHydration() {
  useEffect(() => {
    void useMachineStore.persist.rehydrate();
  }, []);

  return null;
}
