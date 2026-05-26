"use client";

import { useState } from "react";
import {
  MAX_COUNTERMEASURES,
  type Countermeasure,
  type GameLevel,
} from "@/lib/game-data";
import { AlertTriangle, Box, ShieldCheck } from "lucide-react";

interface DefenderPhaseProps {
  level: GameLevel;
  onConfirm: (countermeasures: Countermeasure[]) => void;
  onBack: () => void;
}

export function DefenderPhase({ level, onConfirm, onBack }: DefenderPhaseProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const budgetUsed = selectedIds.size;
  const budgetExhausted = budgetUsed >= MAX_COUNTERMEASURES;
  const canConfirm = budgetUsed === MAX_COUNTERMEASURES;

  const toggleCountermeasure = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        return next;
      }
      if (next.size >= MAX_COUNTERMEASURES) return prev;
      next.add(id);
      return next;
    });
  };

  const handleConfirm = () => {
    const selected = level.countermeasures.filter((c) => selectedIds.has(c.id));
    if (selected.length !== MAX_COUNTERMEASURES) return;
    onConfirm(selected);
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900/60 px-3 py-2 text-sm text-zinc-300 transition hover:border-cyan-500/50 hover:text-cyan-300"
        >
          Level ändern
        </button>
        <BudgetBadge used={budgetUsed} max={MAX_COUNTERMEASURES} />
      </div>

      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400/80">
          Schritt 3 — Defender Phase
        </p>
        <h2 className="mt-2 text-xl font-semibold text-white">
          System absichern: {level.name}
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-zinc-400">
          Spieler 1 (Verteidiger): Wähle genau{" "}
          <span className="font-medium text-cyan-300">{MAX_COUNTERMEASURES}</span> von{" "}
          <span className="font-medium text-cyan-300">{level.countermeasures.length}</span>{" "}
          Gegenmaßnahmen — der Hacker startet{" "}
          <span className="font-medium text-red-400/90">{level.maxAttacks}</span> Angriff
          {level.maxAttacks > 1 ? "e" : ""} gleichzeitig.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
          <div className="mb-4 flex items-center gap-2">
            <Box className="h-5 w-5 text-fuchsia-400" />
            <h3 className="font-semibold text-white">Assets im Scope</h3>
          </div>
          <p className="mb-4 text-xs text-zinc-500">
            Diese Komponenten müssen durch deine Maßnahmen geschützt werden.
          </p>
          <ul className="space-y-3">
            {level.assets.map((asset) => (
              <li
                key={asset}
                className="flex items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-950/80 px-4 py-3"
              >
                <span className="h-2 w-2 shrink-0 rounded-full bg-fuchsia-500 shadow-[0_0_8px_rgba(217,70,239,0.8)]" />
                <span className="text-sm text-zinc-200">{asset}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-cyan-400" />
              <h3 className="font-semibold text-white">Security Controls</h3>
            </div>
            <BudgetBadge used={budgetUsed} max={MAX_COUNTERMEASURES} compact />
          </div>

          {budgetExhausted && (
            <div
              role="status"
              className="mb-4 flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-950/40 px-3 py-2 text-sm text-amber-200"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <span>Budget aufgebraucht — hebe eine Auswahl auf, um eine andere Maßnahme zu wählen.</span>
            </div>
          )}

          <ul className="space-y-3">
            {level.countermeasures.map((cm) => {
              const isChecked = selectedIds.has(cm.id);
              const isDisabled = !isChecked && budgetExhausted;

              return (
                <li key={cm.id}>
                  <label
                    className={`flex cursor-pointer gap-3 rounded-lg border p-4 transition ${
                      isDisabled
                        ? "cursor-not-allowed border-zinc-800/60 bg-zinc-950/40 opacity-50"
                        : isChecked
                          ? "border-cyan-500/60 bg-cyan-950/30 shadow-[0_0_20px_rgba(34,211,238,0.12)]"
                          : "border-zinc-800 bg-zinc-950/80 hover:border-zinc-600"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      disabled={isDisabled}
                      onChange={() => toggleCountermeasure(cm.id)}
                      className="mt-1 h-4 w-4 shrink-0 rounded border-zinc-600 bg-zinc-900 text-cyan-500 focus:ring-cyan-500/50 disabled:cursor-not-allowed"
                    />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-white">{cm.name}</span>
                      <span className="mt-1 block text-xs leading-relaxed text-zinc-400">
                        {cm.description}
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        <button
          type="button"
          onClick={handleConfirm}
          disabled={!canConfirm}
          className="rounded-xl border border-emerald-500/50 bg-emerald-600 px-8 py-3 text-sm font-semibold text-white shadow-[0_0_30px_rgba(16,185,129,0.25)] transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:border-zinc-700 disabled:bg-zinc-800 disabled:text-zinc-500 disabled:shadow-none"
        >
          System verteidigen →
        </button>
        {!canConfirm && (
          <p className="text-xs text-zinc-500">
            Wähle noch {MAX_COUNTERMEASURES - budgetUsed} Maßnahme
            {MAX_COUNTERMEASURES - budgetUsed === 1 ? "" : "n"}.
          </p>
        )}
      </div>
    </section>
  );
}

function BudgetBadge({
  used,
  max,
  compact,
}: {
  used: number;
  max: number;
  compact?: boolean;
}) {
  const exhausted = used >= max;
  return (
    <span
      className={`rounded-full border font-mono text-xs font-medium ${
        exhausted
          ? "border-amber-500/50 bg-amber-950/50 text-amber-300"
          : "border-cyan-500/40 bg-cyan-950/40 text-cyan-300"
      } ${compact ? "px-2.5 py-1" : "px-3 py-1.5"}`}
    >
      Budget: {used}/{max}
    </span>
  );
}
