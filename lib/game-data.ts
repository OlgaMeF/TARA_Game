export type GameDifficulty = 1 | 2 | 3;

export const MAX_COUNTERMEASURES = 3;

export interface Countermeasure {
  id: string;
  name: string;
  description: string;
}

export interface Attack {
  id: string;
  name: string;
  description: string;
  /** ID der Gegenmaßnahme, die diesen Angriff zu 100 % blockiert */
  defeatedBy: string;
}

export interface AttackResult {
  attack: Attack;
  blocked: boolean;
  requiredCountermeasure: Countermeasure | undefined;
  usedCountermeasure: Countermeasure | undefined;
}

export interface GameLevel {
  id: string;
  name: string;
  description: string;
  difficulty: GameDifficulty;
  /** Anzahl gleichzeitiger Angriffe des Hackers in dieser Runde */
  maxAttacks: number;
  assets: string[];
  countermeasures: Countermeasure[];
  attacks: Attack[];
}

export function isAttackBlocked(
  attack: Attack,
  countermeasures: Countermeasure[]
): boolean {
  return countermeasures.some((c) => c.id === attack.defeatedBy);
}

export function evaluateRound(
  attacks: Attack[],
  countermeasures: Countermeasure[],
  level: GameLevel
): { results: AttackResult[]; defenderWins: boolean } {
  const results: AttackResult[] = attacks.map((attack) => {
    const requiredCountermeasure = level.countermeasures.find(
      (c) => c.id === attack.defeatedBy
    );
    const usedCountermeasure = countermeasures.find(
      (c) => c.id === attack.defeatedBy
    );
    return {
      attack,
      blocked: usedCountermeasure !== undefined,
      requiredCountermeasure,
      usedCountermeasure,
    };
  });

  const defenderWins = results.every((r) => r.blocked);
  return { results, defenderWins };
}

/** Zieht `count` verschiedene Angriffe ohne Zurücklegen (für KI-Modus). */
export function pickRandomAttacks(
  attacks: Attack[],
  count: number
): Attack[] {
  const pool = [...attacks];
  const picked: Attack[] = [];
  const n = Math.min(count, pool.length);

  for (let i = 0; i < n; i++) {
    const index = Math.floor(Math.random() * pool.length);
    picked.push(pool.splice(index, 1)[0]);
  }

  return picked;
}

export const GAME_LEVELS: GameLevel[] = [
  {
    id: "door-ecu",
    name: "Türsteuergerät (Door ECU)",
    description:
      "Einstiegsszenario: begrenzte Angriffsfläche, lokale Kommunikation und wenige kritische Assets.",
    difficulty: 1,
    maxAttacks: 1,
    assets: ["CAN Bus Interface", "Key Fob Receiver", "Window Motor Control"],
    countermeasures: [
      {
        id: "mac",
        name: "Message Authentication Codes (MAC)",
        description:
          "Authentifiziert CAN-Frames kryptografisch und verhindert unbemerkte Manipulation von Tür- und Fensterbefehlen.",
      },
      {
        id: "anti-replay",
        name: "Anti-Replay Counter",
        description:
          "Monotone Zähler in Nachrichten verhindern die Wiederholung abgefangener Keyless- oder Steuerbefehle.",
      },
      {
        id: "secure-boot",
        name: "Secure Boot",
        description:
          "Verifiziert die Firmware-Signatur beim Start und blockiert nicht autorisierte Door-ECU-Software.",
      },
      {
        id: "hsm",
        name: "Hardware Security Module (HSM)",
        description:
          "Schützt Schlüsselmaterial für Komfortfunktionen in tamper-resistentem Hardware und isoliert kritische Crypto-Operationen.",
      },
      {
        id: "memory-protection",
        name: "Memory Protection / ASLR",
        description:
          "Stack-Canaries, DEP und Adressraum-Randomisierung erschweren Speicher-korruptionsbasierte Exploits auf dem ECU.",
      },
    ],
    attacks: [
      {
        id: "relay-attack-keyfob",
        name: "Relay Attack auf Key Fob",
        description:
          "Verlängert das Keyless-Signal per Relay — Tür öffnet sich, ohne dass der Schlüssel in Reichweite ist.",
        defeatedBy: "anti-replay",
      },
      {
        id: "can-bus-spoofing",
        name: "CAN Bus Message Spoofing",
        description:
          "Injiziert gefälschte CAN-Frames für Tür- und Fenstersteuerung über das Bus-Interface.",
        defeatedBy: "mac",
      },
      {
        id: "physical-ecu-swap",
        name: "Physischer ECU-Tausch",
        description:
          "Austausch des Door-ECU gegen manipulierte Hardware mit eigener Firmware im Werkstattkontext.",
        defeatedBy: "secure-boot",
      },
      {
        id: "buffer-overflow",
        name: "Buffer Overflow Exploit",
        description:
          "Überlauf in einer Komfort-Softwarekomponente ermöglicht beliebigen Code auf dem Door-ECU.",
        defeatedBy: "memory-protection",
      },
    ],
  },
  {
    id: "gateway-ecu",
    name: "Gateway ECU",
    description:
      "Mittleres Szenario: zentrale Vermittlung zwischen Bussen, erweiterte Angriffsvektoren und mehr Assets.",
    difficulty: 2,
    maxAttacks: 2,
    assets: ["OBD-II Port", "Internal Routing Table", "Firmware Storage"],
    countermeasures: [
      {
        id: "ids",
        name: "Intrusion Detection System (IDS)",
        description:
          "Erkennt anomale Bus- und Diagnose-Traffic-Muster am Gateway und löst Alarme bei verdächtigen Mustern aus.",
      },
      {
        id: "vlan-segmentation",
        name: "VLAN Segmentation",
        description:
          "Trennt Domänen (z. B. Powertrain vs. Infotainment) und begrenzt laterale Bewegung über das Gateway.",
      },
      {
        id: "firewall-rules",
        name: "Strict Firewall Rules",
        description:
          "Whitelist-basierte Weiterleitung: nur explizit erlaubte Nachrichten und Dienste passieren das Gateway.",
      },
      {
        id: "secure-diagnostics",
        name: "Secure Diagnostics Access",
        description:
          "OBD und Werkstattzugriff nur nach Authentifizierung und Rollenprüfung — kein offener Vollzugriff.",
      },
      {
        id: "secure-debugging",
        name: "Secure Debugging",
        description:
          "Debug- und Test-Ports nur im gesicherten Entwicklungsmodus, mit Authentifizierung und Audit-Logging.",
      },
      {
        id: "hardware-trust-anchor",
        name: "Hardware Trust Anchor",
        description:
          "Root of Trust im sicheren Element verankert Schlüssel und Integritätsprüfungen für Gateway-Firmware.",
      },
    ],
    attacks: [
      {
        id: "malicious-firmware-obd",
        name: "Malicious Firmware Flash über OBD",
        description:
          "Unautorisierter Flash-Vorgang über den OBD-II-Port mit kompromittierter Werkstatt-Software.",
        defeatedBy: "secure-diagnostics",
      },
      {
        id: "lateral-movement",
        name: "Lateral Movement im Netzwerk",
        description:
          "Ausnutzung des Gateways, um von einem Bus-Segment in kritische Domänen vorzudringen.",
        defeatedBy: "vlan-segmentation",
      },
      {
        id: "can-flooding-dos",
        name: "Flooding DoS Attack auf CAN",
        description:
          "Massenhaftes Senden von Frames überflutet den Bus und legt Routing und Diagnose lahm.",
        defeatedBy: "ids",
      },
      {
        id: "jtag-debug-exploit",
        name: "JTAG / Debug Port Exploit",
        description:
          "Unbefugter Zugriff auf den Entwicklungsport zum Auslesen von Firmware und Schlüsselmaterial.",
        defeatedBy: "secure-debugging",
      },
      {
        id: "trust-anchor-bypass",
        name: "Trust Anchor Bypass",
        description:
          "Manipulation des Root-of-Trust, um signaturgeprüfte Gateway-Images zu ersetzen.",
        defeatedBy: "hardware-trust-anchor",
      },
    ],
  },
  {
    id: "connected-car",
    name: "Connected Car System (Telematics)",
    description:
      "Komplexes Szenario: Cloud-Anbindung, OTA, Remote Services und hohe TARA-Komplexität nach ISO/SAE 21434.",
    difficulty: 3,
    maxAttacks: 3,
    assets: [
      "Cellular Modem (5G)",
      "Telematics API",
      "Infotainment App Sandboxing",
    ],
    countermeasures: [
      {
        id: "mtls",
        name: "Mutual TLS (mTLS)",
        description:
          "Gegenseitige Zertifikatsprüfung zwischen Fahrzeug und Backend — nur vertrauenswürdige Endpunkte verbinden.",
      },
      {
        id: "ota-signature",
        name: "Over-The-Air (OTA) Signature Check",
        description:
          "Jedes Firmware- und Konfigurationspaket wird vor Installation kryptografisch signaturgeprüft.",
      },
      {
        id: "api-rate-limiting",
        name: "API Rate Limiting",
        description:
          "Begrenzt Remote-API-Aufrufe pro Identität und Zeitfenster — Schutz vor Brute-Force und Abuse.",
      },
      {
        id: "penetration-testing",
        name: "Penetration Testing",
        description:
          "Regelmäßige Red-Team- und Pentest-Zyklen für Telematics und Cloud — Schwachstellen vor Serienstart schließen.",
      },
      {
        id: "app-whitelisting",
        name: "App Whitelisting",
        description:
          "Nur kryptografisch freigegebene Apps dürfen im Infotainment-Sandbox-Kontext ausgeführt werden.",
      },
      {
        id: "hardware-trust-anchor",
        name: "Hardware Trust Anchor",
        description:
          "Sicheres Element hält Fahrzeug-Identität und Schlüssel für Telematics und OTA getrennt von der App-Welt.",
      },
      {
        id: "memory-protection",
        name: "Memory Protection / ASLR",
        description:
          "Härtung der Infotainment- und Middleware-Stacks gegen Speicher-Manipulation und ROP-Ketten.",
      },
    ],
    attacks: [
      {
        id: "mitm-backend-api",
        name: "Man-in-the-Middle auf Backend-API",
        description:
          "Abfangen und Manipulation des Traffics zwischen Fahrzeug und Telematics-Cloud.",
        defeatedBy: "mtls",
      },
      {
        id: "malicious-ota",
        name: "Malicious OTA Update Package",
        description:
          "Einschleusen eines manipulierten Firmware-Pakets über den OTA-Kanal.",
        defeatedBy: "ota-signature",
      },
      {
        id: "infotainment-exploit",
        name: "Exploit in Infotainment App",
        description:
          "Ausnutzung einer Schwachstelle in einer Drittanbieter-App im Infotainment-Sandbox.",
        defeatedBy: "api-rate-limiting",
      },
      {
        id: "sideloaded-malware-app",
        name: "Sideloaded Malware App",
        description:
          "Installation einer nicht freigegebenen App über USB oder kompromittiertes Entwickler-Konto.",
        defeatedBy: "app-whitelisting",
      },
      {
        id: "rop-chain-exploit",
        name: "ROP Chain Exploit",
        description:
          "Return-Oriented Programming umgeht NX und führt privilegierten Code in der IVI-Stack aus.",
        defeatedBy: "memory-protection",
      },
      {
        id: "compromised-telematics-pki",
        name: "Compromised Telematics PKI",
        description:
          "Gestohlene oder gefälschte Backend-Zertifikate ermöglichen vertrauenswürdige Man-in-the-Middle-Sessions.",
        defeatedBy: "hardware-trust-anchor",
      },
    ],
  },
];

export const DIFFICULTY_LABELS: Record<GameDifficulty, string> = {
  1: "Einfach",
  2: "Mittel",
  3: "Schwer",
};
