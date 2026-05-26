"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  evaluateRound,
  type Attack,
  type Countermeasure,
  type GameLevel,
} from "@/lib/game-data";
import {
  AlertOctagon,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Shield,
  Skull,
  Trophy,
  XCircle,
} from "lucide-react";

const CALCULATION_DURATION_MS = 2800;
const ROUND_POINTS = 100;

const CALCULATION_MESSAGES = [
  "Analysiere Attack Feasibility...",
  "Kreuze Impact Matrix...",
  "Gleiche Controls ab...",
  "Bewerte Multi-Vector-Angriffe...",
  "ISO/SAE 21434 Risk Assessment läuft...",
];

interface ResultPhaseProps {
  level: GameLevel;
  countermeasures: Countermeasure[];
  attacks: Attack[];
  defenderScore: number;
  hackerScore: number;
  onScoreAward: (winner: "defender" | "hacker", points: number) => void;
  onPlayAgain: () => void;
}

export function ResultPhase({
  level,
  countermeasures,
  attacks,
  defenderScore,
  hackerScore,
  onScoreAward,
  onPlayAgain,
}: ResultPhaseProps) {
  const [isCalculating, setIsCalculating] = useState(true);
  const [progress, setProgress] = useState(0);
  const [messageIndex, setMessageIndex] = useState(0);
  const scoreAwarded = useRef(false);

  const { results, defenderWins } = useMemo(
    () => evaluateRound(attacks, countermeasures, level),
    [attacks, countermeasures, level]
  );

  const breachedCount = results.filter((r) => !r.blocked).length;

  useEffect(() => {
    const start = Date.now();
    const progressInterval = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, (elapsed / CALCULATION_DURATION_MS) * 100);
      setProgress(pct);
      if (elapsed >= CALCULATION_DURATION_MS) {
        clearInterval(progressInterval);
        setIsCalculating(false);
      }
    }, 50);

    const messageInterval = setInterval(() => {
      setMessageIndex((i) => (i + 1) % CALCULATION_MESSAGES.length);
    }, 650);

    const doneTimer = setTimeout(() => {
      setIsCalculating(false);
      setProgress(100);
    }, CALCULATION_DURATION_MS);

    return () => {
      clearInterval(progressInterval);
      clearInterval(messageInterval);
      clearTimeout(doneTimer);
    };
  }, []);

  useEffect(() => {
    if (isCalculating || scoreAwarded.current) return;
    scoreAwarded.current = true;
    onScoreAward(defenderWins ? "defender" : "hacker", ROUND_POINTS);
  }, [isCalculating, defenderWins, onScoreAward]);

  return (
    <section className="space-y-8">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-400/80">
          Schritt 5 — TARA Simulation
        </p>
        <h2 className="mt-2 text-xl font-semibold text-white">{level.name}</h2>
        <p className="mt-1 text-xs text-zinc-500">
          {attacks.length} Angriffsvektor{attacks.length > 1 ? "en" : ""} · Asymmetrische
          Auflösung
        </p>
      </div>

      <div className="flex justify-center gap-6 font-mono text-sm">
        <ScorePill label="Defender" score={defenderScore} accent="cyan" />
        <ScorePill label="Hacker" score={hackerScore} accent="red" />
      </div>

      {isCalculating ? (
        <CalculationScreen progress={progress} message={CALCULATION_MESSAGES[messageIndex]} />
      ) : (
        <ResolutionScreen
          results={results}
          countermeasures={countermeasures}
          defenderWins={defenderWins}
          breachedCount={breachedCount}
          roundPoints={ROUND_POINTS}
        />
      )}

      {!isCalculating && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={onPlayAgain}
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-600 bg-zinc-900/80 px-6 py-3 text-sm font-semibold text-zinc-200 transition hover:border-cyan-500/50 hover:text-cyan-300"
          >
            <RotateCcw className="h-4 w-4" />
            Neues Spiel / Nächstes Level
          </button>
        </div>
      )}
    </section>
  );
}

function CalculationScreen({
  progress,
  message,
}: {
  progress: number;
  message: string;
}) {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-amber-500/30 bg-amber-950/20 p-8 text-center shadow-[0_0_40px_rgba(245,158,11,0.12)]">
      <Loader2 className="mx-auto h-10 w-10 animate-spin text-amber-400" />
      <p className="mt-4 font-mono text-sm font-medium text-amber-200">
        TARA Risk Assessment läuft...
      </p>
      <p className="mt-2 min-h-[1.25rem] font-mono text-xs text-amber-400/80 transition-opacity">
        {message}
      </p>
      <div className="mt-6 h-2 overflow-hidden rounded-full bg-zinc-900">
        <div
          className="h-full rounded-full bg-gradient-to-r from-amber-600 to-amber-400 transition-[width] duration-100 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="mt-2 font-mono text-xs text-zinc-500">{Math.round(progress)}%</p>
    </div>
  );
}

function ResolutionScreen({
  results,
  countermeasures,
  defenderWins,
  breachedCount,
  roundPoints,
}: {
  results: ReturnType<typeof evaluateRound>["results"];
  countermeasures: Countermeasure[];
  defenderWins: boolean;
  breachedCount: number;
  roundPoints: number;
}) {
  return (
    <div className="space-y-6">
      <div>
        <p className="mb-3 text-center text-xs font-semibold uppercase tracking-widest text-zinc-500">
          Angriffs-Auflösung
        </p>
        <ul className="mx-auto max-w-2xl space-y-3">
          {results.map((result) => (
            <li
              key={result.attack.id}
              className={`flex gap-3 rounded-xl border px-4 py-3 ${
                result.blocked
                  ? "border-emerald-500/40 bg-emerald-950/25"
                  : "border-red-600/50 bg-red-950/30"
              }`}
            >
              {result.blocked ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
              ) : (
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
              )}
              <div className="min-w-0 text-left text-sm">
                <p
                  className={`font-semibold ${result.blocked ? "text-emerald-200" : "text-red-200"}`}
                >
                  {result.attack.name}
                </p>
                {result.blocked && result.usedCountermeasure ? (
                  <p className="mt-1 text-xs text-emerald-400/90">
                    Geblockt durch {result.usedCountermeasure.name}
                  </p>
                ) : !result.blocked && result.requiredCountermeasure ? (
                  <p className="mt-1 text-xs text-red-300/90">
                    Erfolgreich! Es fehlte {result.requiredCountermeasure.name}
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <p className="mb-3 text-center text-xs font-semibold uppercase tracking-widest text-zinc-500">
          Gewählte Gegenmaßnahmen (Defender)
        </p>
        <ul className="mx-auto grid max-w-2xl gap-3 sm:grid-cols-3">
          {countermeasures.map((cm) => {
            const blockedAny = results.some(
              (r) => r.blocked && r.usedCountermeasure?.id === cm.id
            );
            return (
              <li
                key={cm.id}
                className={`rounded-xl border px-4 py-3 text-sm ${
                  blockedAny
                    ? "border-emerald-500/40 bg-emerald-950/30 text-emerald-100"
                    : "border-zinc-800 bg-zinc-900/60 text-zinc-400"
                }`}
              >
                <span className="block font-medium">{cm.name}</span>
                {blockedAny && (
                  <span className="mt-1 block text-xs text-emerald-400">Eingesetzt</span>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {defenderWins ? (
        <div className="mx-auto max-w-xl rounded-2xl border-2 border-emerald-500/60 bg-emerald-950/40 p-8 text-center shadow-[0_0_50px_rgba(16,185,129,0.25)]">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-400" />
          <p className="mt-4 font-mono text-xl font-bold uppercase tracking-wide text-emerald-300">
            ACCESS DENIED
          </p>
          <p className="mt-1 text-lg font-semibold text-emerald-200">
            TARA Risk mitigated
          </p>
          <p className="mt-3 text-sm text-emerald-100/80">
            Alle {results.length} Angriffe abgewehrt! Defender gewinnt.
          </p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-900/50 px-4 py-2">
            <Trophy className="h-5 w-5 text-emerald-400" />
            <span className="font-mono text-sm font-semibold text-emerald-300">
              +{roundPoints} TARA-Punkte · Defender
            </span>
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-xl rounded-2xl border-2 border-red-600/70 bg-red-950/50 p-8 text-center shadow-[0_0_50px_rgba(220,38,38,0.3)]">
          <AlertOctagon className="mx-auto h-14 w-14 text-red-500" />
          <p className="mt-4 font-mono text-xl font-bold uppercase tracking-wide text-red-400">
            SYSTEM COMPROMISED
          </p>
          <p className="mt-1 text-lg font-semibold text-red-300">
            Unmitigated Risk found
          </p>
          <p className="mt-3 text-sm text-red-100/80">
            {breachedCount} von {results.length} Angriff
            {results.length > 1 ? "en" : ""} durchgebrochen — Hacker gewinnt.
          </p>
          <p className="mt-2 text-xs text-red-300/70">
            Asymmetrische Cybersecurity: Ein einziger Durchbruch genügt.
          </p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-red-500/40 bg-red-900/50 px-4 py-2">
            <Skull className="h-5 w-5 text-red-400" />
            <span className="font-mono text-sm font-semibold text-red-300">
              +{roundPoints} TARA-Punkte · Hacker
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function ScorePill({
  label,
  score,
  accent,
}: {
  label: string;
  score: number;
  accent: "cyan" | "red";
}) {
  const styles =
    accent === "cyan"
      ? "border-cyan-500/40 bg-cyan-950/30 text-cyan-300"
      : "border-red-500/40 bg-red-950/30 text-red-300";

  return (
    <div className={`flex items-center gap-2 rounded-full border px-4 py-2 ${styles}`}>
      {accent === "cyan" ? (
        <Shield className="h-4 w-4" />
      ) : (
        <Skull className="h-4 w-4" />
      )}
      <span>
        {label}: <strong>{score}</strong> PTS
      </span>
    </div>
  );
}
