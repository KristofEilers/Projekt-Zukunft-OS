"use client";

import { useEffect, useRef } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";

// Ruft den idempotenten Seed einmal pro App-Start auf, damit Kategorien,
// Fragen, Methoden, Standardprofil und Default-Settings vorhanden sind.
export function SeedGate() {
  const seed = useMutation(api.seed.seed);
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    seed().catch(() => {
      /* Seed ist idempotent; Fehler still ignorieren (z. B. Backend startet noch) */
    });
  }, [seed]);
  return null;
}
