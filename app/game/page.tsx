"use client";

import { useCallback, useState, type ReactNode } from "react";
import Link from "next/link";
import { AttackerPhase } from "@/components/game/AttackerPhase";
import { DefenderPhase } from "@/components/game/DefenderPhase";
import { ResultPhase } from "@/components/game/ResultPhase";
import {
  DIFFICULTY_LABELS,
  GAME_LEVELS,
  type Attack,
  MAX_COUNTERMEASURES,
  type Countermeasure,
  type GameLevel,
} from "@/lib/game-data";
import { ArrowLeft, Shield, Swords, User, Users } from "lucide-react";

type GameStep =
  | "mode-select"
  | "level-select"
  | "defender-phase"
  | "attacker-phase"
  | "result-phase";
type PlayerMode = 1 | 2;

export default function GamePage() {
  const [step, setStep] = useState<GameStep>("mode-select");
  const [playerMode, setPlayerMode] = useState<PlayerMode | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<GameLevel | null>(null);
  const [selectedCountermeasures, setSelectedCountermeasures] = useState<
    Countermeasure[]
  >([]);
  const [selectedAttacks, setSelectedAttacks] = useState<Attack[]>([]);
  const [defenderScore, setDefenderScore] = useState(0);
  const [hackerScore, setHackerScore] = useState(0);

  const resetGameProgress = () => {
    setSelectedCountermeasures([]);
    setSelectedAttacks([]);
  };

  const handleScoreAward = useCallback(
    (winner: "defender" | "hacker", points: number) => {
      if (winner === "defender") {
        setDefenderScore((s) => s + points);
      } else {
        setHackerScore((s) => s + points);
      }
    },
    []
  );

  const handlePlayAgain = () => {
    resetGameProgress();
    setStep("level-select");
  };

  const handleModeSelect = (mode: PlayerMode) => {
    setPlayerMode(mode);
    setSelectedLevel(null);
    resetGameProgress();
    setStep("level-select");
  };

  const handleLevelSelect = (level: GameLevel) => {
    setSelectedLevel(level);
    resetGameProgress();
  };

  const handleStartDefender = () => {
    if (!selectedLevel) return;
    resetGameProgress();
    setStep("defender-phase");
  };

  const handleDefenderConfirm = (countermeasures: Countermeasure[]) => {
    setSelectedCountermeasures(countermeasures);
    setSelectedAttacks([]);
    setStep("attacker-phase");
  };

  const handleAttackerConfirm = (attacks: Attack[]) => {
    setSelectedAttacks(attacks);
    setStep("result-phase");
  };

  const handleBackToMode = () => {
    setStep("mode-select");
    setSelectedLevel(null);
    resetGameProgress();
  };

  const handleBackToLevel = () => {
    setStep("level-select");
    resetGameProgress();
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-zinc-100">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-32 top-0 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-fuchsia-500/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-cyan-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Zurück
          </Link>
          <div className="text-center sm:flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-400/80">
              ISO / SAE 21434 Simulation
            </p>
            <h1 className="mt-1 bg-gradient-to-r from-cyan-300 via-fuchsia-300 to-emerald-300 bg-clip-text text-2xl font-bold text-transparent sm:text-3xl">
              Hack the Car or Defend the System
            </h1>
          </div>
          <div className="hidden w-24 sm:block" aria-hidden />
        </header>

        <StepIndicator currentStep={step} />

        {step === "mode-select" && (
          <section className="space-y-6">
            <div className="text-center">
              <h2 className="text-xl font-semibold text-white">Schritt 1 — Spielmodus</h2>
              <p className="mt-2 text-sm text-zinc-400">
                Wähle, ob du allein gegen das System spielst oder zu zweit antrittst.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <ModeCard
                title="1 Player (vs. AI)"
                description="Du übernimmst Defender oder Attacker — der Gegner wird simuliert."
                icon={<User className="h-8 w-8 text-cyan-400" />}
                accent="cyan"
                onClick={() => handleModeSelect(1)}
              />
              <ModeCard
                title="2 Players"
                description="Zwei Spieler: einer verteidigt das System, einer greift an."
                icon={<Users className="h-8 w-8 text-fuchsia-400" />}
                accent="fuchsia"
                onClick={() => handleModeSelect(2)}
              />
            </div>
          </section>
        )}

        {step === "level-select" && playerMode !== null && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleBackToMode}
                className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900/60 px-3 py-2 text-sm text-zinc-300 transition hover:border-cyan-500/50 hover:text-cyan-300"
              >
                <ArrowLeft className="h-4 w-4" />
                Modus ändern
              </button>
              <span className="rounded-full border border-zinc-700 bg-zinc-900/80 px-3 py-1 text-xs text-zinc-400">
                Modus:{" "}
                <span className="font-medium text-zinc-200">
                  {playerMode === 1 ? "1 Spieler (vs. AI)" : "2 Spieler"}
                </span>
              </span>
            </div>

            <div className="text-center">
              <h2 className="text-xl font-semibold text-white">Schritt 2 — Zielsystem</h2>
              <p className="mt-2 text-sm text-zinc-400">
                Wähle das Fahrzeugsystem für diese TARA-Runde.
              </p>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              {GAME_LEVELS.map((level) => (
                <LevelCard
                  key={level.id}
                  level={level}
                  selected={selectedLevel?.id === level.id}
                  onSelect={() => handleLevelSelect(level)}
                />
              ))}
            </div>

            {selectedLevel && (
              <div className="flex flex-col items-center gap-4 rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-6 text-center shadow-[0_0_30px_rgba(16,185,129,0.15)]">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
                    Level gewählt
                  </p>
                  <p className="mt-2 text-lg font-semibold text-white">{selectedLevel.name}</p>
                  <p className="mt-1 text-sm text-zinc-400">
                    Defender: {MAX_COUNTERMEASURES} aus {selectedLevel.countermeasures.length}{" "}
                    Maßnahmen · Hacker: {selectedLevel.maxAttacks} Angriff
                    {selectedLevel.maxAttacks > 1 ? "e" : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleStartDefender}
                  className="rounded-xl border border-cyan-500/50 bg-cyan-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-500"
                >
                  Zur Defender-Phase →
                </button>
              </div>
            )}
          </section>
        )}

        {step === "defender-phase" && selectedLevel && (
          <DefenderPhase
            level={selectedLevel}
            onConfirm={handleDefenderConfirm}
            onBack={handleBackToLevel}
          />
        )}

        {step === "attacker-phase" && selectedLevel && playerMode !== null && (
          <AttackerPhase
            level={selectedLevel}
            playerMode={playerMode}
            onConfirm={handleAttackerConfirm}
          />
        )}

        {step === "result-phase" &&
          selectedLevel &&
          selectedAttacks.length > 0 &&
          selectedCountermeasures.length > 0 && (
            <ResultPhase
              key={`${selectedAttacks.map((a) => a.id).join("-")}-${selectedCountermeasures.map((c) => c.id).join("-")}`}
              level={selectedLevel}
              countermeasures={selectedCountermeasures}
              attacks={selectedAttacks}
              defenderScore={defenderScore}
              hackerScore={hackerScore}
              onScoreAward={handleScoreAward}
              onPlayAgain={handlePlayAgain}
            />
          )}
      </div>
    </div>
  );
}

const STEP_ORDER: GameStep[] = [
  "mode-select",
  "level-select",
  "defender-phase",
  "attacker-phase",
  "result-phase",
];

function StepIndicator({ currentStep }: { currentStep: GameStep }) {
  const steps = [
    { id: "mode-select" as const, label: "Modus" },
    { id: "level-select" as const, label: "Level" },
    { id: "defender-phase" as const, label: "Defender" },
    { id: "attacker-phase" as const, label: "Attacker" },
    { id: "result-phase" as const, label: "Ergebnis" },
  ];

  const currentIndex = STEP_ORDER.indexOf(currentStep);

  return (
    <ol className="mb-10 flex flex-wrap justify-center gap-2 sm:gap-3">
      {steps.map((s, index) => {
        const isActive = s.id === currentStep;
        const isDone = index < currentIndex;

        return (
          <li key={s.id} className="flex items-center gap-2 sm:gap-3">
            <div
              className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium sm:px-4 sm:text-sm ${
                isActive
                  ? "border border-cyan-500/60 bg-cyan-500/10 text-cyan-300"
                  : isDone
                    ? "border border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                    : "border border-zinc-800 bg-zinc-900/50 text-zinc-500"
              }`}
            >
              <span className="font-mono">{index + 1}</span>
              <span>{s.label}</span>
            </div>
            {index < steps.length - 1 && (
              <span className="hidden h-px w-4 bg-zinc-700 sm:block" aria-hidden />
            )}
          </li>
        );
      })}
    </ol>
  );
}

function ModeCard({
  title,
  description,
  icon,
  accent,
  onClick,
}: {
  title: string;
  description: string;
  icon: ReactNode;
  accent: "cyan" | "fuchsia";
  onClick: () => void;
}) {
  const borderHover =
    accent === "cyan"
      ? "hover:border-cyan-500/60 hover:shadow-[0_0_40px_rgba(34,211,238,0.2)]"
      : "hover:border-fuchsia-500/60 hover:shadow-[0_0_40px_rgba(217,70,239,0.2)]";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex flex-col items-start rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 text-left transition ${borderHover}`}
    >
      <div className="mb-4 rounded-xl border border-zinc-700 bg-zinc-950/80 p-3">{icon}</div>
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-zinc-400">{description}</p>
      <span className="mt-6 text-sm font-medium text-zinc-300 group-hover:text-white">
        Auswählen →
      </span>
    </button>
  );
}

function LevelCard({
  level,
  selected,
  onSelect,
}: {
  level: GameLevel;
  selected: boolean;
  onSelect: () => void;
}) {
  const difficultyColors: Record<number, string> = {
    1: "text-emerald-400 border-emerald-500/40 bg-emerald-500/10",
    2: "text-amber-400 border-amber-500/40 bg-amber-500/10",
    3: "text-rose-400 border-rose-500/40 bg-rose-500/10",
  };

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`flex flex-col rounded-2xl border p-6 text-left transition ${
        selected
          ? "border-cyan-500/70 bg-cyan-950/30 shadow-[0_0_35px_rgba(34,211,238,0.2)]"
          : "border-zinc-800 bg-zinc-900/70 hover:border-zinc-600 hover:bg-zinc-900"
      }`}
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <span className="font-mono text-xs text-zinc-500">Level {level.difficulty}</span>
        <span
          className={`rounded-full border px-2 py-0.5 text-xs font-medium ${difficultyColors[level.difficulty]}`}
        >
          {DIFFICULTY_LABELS[level.difficulty]}
        </span>
      </div>
      <div className="mb-3 flex gap-2">
        {level.difficulty >= 2 ? (
          <Swords className="h-5 w-5 text-fuchsia-400/80" />
        ) : null}
        <Shield className="h-5 w-5 text-cyan-400/80" />
      </div>
      <h3 className="text-base font-semibold leading-snug text-white">{level.name}</h3>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-zinc-400">{level.description}</p>
      <p className="mt-3 font-mono text-xs text-zinc-500">
        3/{level.countermeasures.length} Controls · {level.maxAttacks}× Angriff
      </p>
      <span className="mt-4 text-sm font-medium text-cyan-400/90">
        {selected ? "Ausgewählt ✓" : "Level starten →"}
      </span>
    </button>
  );
}
