"use client";

import { useState } from "react";
import {
  MAX_COUNTERMEASURES,
  pickRandomAttacks,
  type Attack,
  type GameLevel,
} from "@/lib/game-data";
import { Box, Cpu, Lock, Skull, Terminal, Zap } from "lucide-react";

interface AttackerPhaseProps {
  level: GameLevel;
  playerMode: 1 | 2;
  onConfirm: (attacks: Attack[]) => void;
}

export function AttackerPhase({ level, playerMode, onConfirm }: AttackerPhaseProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [aiRevealed, setAiRevealed] = useState<Attack[] | null>(null);

  const { maxAttacks } = level;
  const selectionCount = selectedIds.size;
  const budgetFull = selectionCount >= maxAttacks;
  const canConfirm = selectionCount === maxAttacks;

  const toggleAttack = (attack: Attack) => {
    if (playerMode !== 2 || aiRevealed !== null) return;

    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(attack.id)) {
        next.delete(attack.id);
        return next;
      }
      if (next.size >= maxAttacks) return prev;
      next.add(attack.id);
      return next;
    });
  };

  const handleConfirmSelection = () => {
    const attacks = level.attacks.filter((a) => selectedIds.has(a.id));
    if (attacks.length !== maxAttacks) return;
    onConfirm(attacks);
  };

  const handleSystemAttack = () => {
    const attacks = pickRandomAttacks(level.attacks, maxAttacks);
    setAiRevealed(attacks);
    setTimeout(() => onConfirm(attacks), 1400);
  };

  return (
    <section className="space-y-6">
      <div className="rounded-xl border border-red-900/60 bg-red-950/20 px-4 py-3 font-mono text-sm text-red-300/90">
        <span className="text-red-500">&gt;</span>{" "}
        Defender hat {MAX_COUNTERMEASURES} von {level.countermeasures.length} Maßnahmen
        gesetzt — Inhalt verborgen.
        <span className="ml-1 animate-pulse text-red-400">█</span>
      </div>

      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-red-400/90">
          Schritt 4 — Attacker Phase
        </p>
        <h2 className="mt-2 font-mono text-xl font-semibold text-red-400">
          Ziel: {level.name}
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-zinc-400">
          {playerMode === 1
            ? `Du hast verteidigt — das System startet ${maxAttacks} Angriff${maxAttacks > 1 ? "e" : ""} gleichzeitig.`
            : `Spieler 2: Wähle ${maxAttacks} Angriff${maxAttacks > 1 ? "e" : ""}. Reicht ein Durchbruch — du gewinnst.`}
        </p>
        <p className="mt-2 font-mono text-xs text-amber-400/90">
          Asymmetrie: Ein ungeblockter Angriff = System kompromittiert
        </p>
      </div>

      <div className="flex justify-center">
        <AttackBudgetBadge selected={selectionCount} max={maxAttacks} aiMode={playerMode === 1} />
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-950/80 p-5">
        <div className="mb-3 flex items-center gap-2 text-zinc-400">
          <Box className="h-4 w-4 text-red-500/80" />
          <span className="font-mono text-xs uppercase tracking-wider">Sichtbare Assets</span>
        </div>
        <ul className="flex flex-wrap gap-2">
          {level.assets.map((asset) => (
            <li
              key={asset}
              className="rounded border border-red-900/40 bg-red-950/30 px-3 py-1.5 font-mono text-xs text-red-200/90"
            >
              {asset}
            </li>
          ))}
        </ul>
      </div>

      {budgetFull && playerMode === 2 && (
        <p className="text-center font-mono text-xs text-amber-400">
          Angriffs-Budget erreicht — hebe eine Auswahl auf, um zu wechseln.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {level.attacks.map((attack) => {
          const isSelected = selectedIds.has(attack.id);
          const isAiRevealed = aiRevealed?.some((a) => a.id === attack.id) ?? false;
          const isDisabled =
            playerMode === 1 || aiRevealed !== null || (!isSelected && budgetFull);

          return (
            <AttackCard
              key={attack.id}
              attack={attack}
              selected={isSelected}
              revealed={isAiRevealed}
              disabled={isDisabled}
              onSelect={() => toggleAttack(attack)}
            />
          );
        })}
      </div>

      {playerMode === 2 && (
        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={handleConfirmSelection}
            disabled={!canConfirm}
            className="rounded-xl border border-red-500/60 bg-red-700 px-8 py-3 font-mono text-sm font-semibold uppercase tracking-wide text-white shadow-[0_0_35px_rgba(239,68,68,0.35)] transition hover:bg-red-600 disabled:cursor-not-allowed disabled:border-zinc-700 disabled:bg-zinc-800 disabled:text-zinc-500 disabled:shadow-none"
          >
            {maxAttacks > 1 ? `${maxAttacks} Angriffe starten` : "Angriff starten"} →
          </button>
          {!canConfirm && (
            <p className="font-mono text-xs text-zinc-500">
              Wähle noch {maxAttacks - selectionCount} Angriff
              {maxAttacks - selectionCount === 1 ? "" : "e"}.
            </p>
          )}
        </div>
      )}

      {playerMode === 1 && (
        <div className="flex flex-col items-center gap-4">
          {aiRevealed ? (
            <div className="space-y-1 text-center">
              <p className="animate-pulse font-mono text-sm text-lime-400">
                System greift an …
              </p>
              <ul className="font-mono text-xs text-lime-400/80">
                {aiRevealed.map((a) => (
                  <li key={a.id}>› {a.name}</li>
                ))}
              </ul>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleSystemAttack}
              className="inline-flex items-center gap-2 rounded-xl border border-lime-500/50 bg-lime-950/50 px-8 py-3 font-mono text-sm font-semibold text-lime-400 shadow-[0_0_30px_rgba(132,204,22,0.2)] transition hover:bg-lime-900/60 hover:text-lime-300"
            >
              <Cpu className="h-5 w-5" />
              System greift an ({maxAttacks}×)
            </button>
          )}
        </div>
      )}
    </section>
  );
}

function AttackBudgetBadge({
  selected,
  max,
  aiMode,
}: {
  selected: number;
  max: number;
  aiMode: boolean;
}) {
  const full = selected >= max;
  return (
    <span
      className={`rounded-full border px-4 py-1.5 font-mono text-xs font-medium ${
        full
          ? "border-red-500/50 bg-red-950/50 text-red-300"
          : "border-zinc-700 bg-zinc-900/80 text-zinc-400"
      }`}
    >
      {aiMode ? `KI wählt: ${max} Angriff${max > 1 ? "e" : ""}` : `Angriffe: ${selected}/${max}`}
    </span>
  );
}

function AttackCard({
  attack,
  selected,
  revealed,
  disabled,
  onSelect,
}: {
  attack: Attack;
  selected: boolean;
  revealed: boolean;
  disabled: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      className={`group flex flex-col rounded-2xl border p-6 text-left transition ${
        revealed
          ? "border-lime-500/70 bg-lime-950/40 shadow-[0_0_40px_rgba(132,204,22,0.25)]"
          : selected
            ? "border-red-500/80 bg-red-950/50 shadow-[0_0_40px_rgba(239,68,68,0.3)]"
            : disabled
              ? "cursor-not-allowed border-zinc-800 bg-zinc-900/40 opacity-60"
              : "border-red-900/50 bg-zinc-950/90 hover:border-red-500/70 hover:shadow-[0_0_35px_rgba(239,68,68,0.2)]"
      }`}
    >
      <div className="mb-4 flex items-center justify-between">
        <Skull className="h-6 w-6 text-red-500 group-hover:text-red-400" />
        {selected && !disabled ? (
          <span className="font-mono text-xs text-red-400">[ SELECTED ]</span>
        ) : revealed ? (
          <span className="font-mono text-xs text-lime-400">[ ACTIVE ]</span>
        ) : (
          <Zap className="h-5 w-5 text-red-900/80 group-hover:text-red-500" />
        )}
      </div>
      <h3 className="font-mono text-base font-semibold leading-snug text-red-300 group-hover:text-red-200">
        {attack.name}
      </h3>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-zinc-500 group-hover:text-zinc-400">
        {attack.description}
      </p>
      <span className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs font-medium uppercase tracking-wider text-red-500/90 group-hover:text-red-400">
        <Terminal className="h-3.5 w-3.5" />
        {disabled && !revealed && !selected ? "Limit" : selected ? "Abwählen" : "Auswählen"}
      </span>
      {disabled && !revealed && !selected && (
        <span className="mt-2 flex items-center gap-1 font-mono text-[10px] text-zinc-600">
          <Lock className="h-3 w-3" />
          Budget voll
        </span>
      )}
    </button>
  );
}
