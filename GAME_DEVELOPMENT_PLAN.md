# Development Plan: TARA Gamification (Hack the Car)

## Ziel
Entwicklung eines interaktiven Gamification-Moduls zur Demonstration der TARA-Methodik (ISO 21434) auf einem Technikforum. Das Spiel ("Hack the Car or Defend the System") simuliert den Konflikt zwischen einem Angreifer (Hacker) und einem Verteidiger (Engineer) in 5 Phasen.

## Phasen
- [x] **Phase 1: Spiel-Setup & Level-Auswahl (Schritt 1 & 2)**
  - UI für Spielstart (1 oder 2 Spieler).
  - Auswahl des Zielsystems (Level 1: Türsteuergerät, Level 2: Gateway ECU, Level 3: Connected Car).
- [x] **Phase 2: Defender Phase (Schritt 3)**
  - Anzeige der Assets des gewählten Levels.
  - Der Defender muss aus einer Liste von Gegenmaßnahmen (Security Controls) maximal 3 auswählen.
- [x] **Phase 3: Attacker Phase (Schritt 4)**
  - Der Hacker wählt einen Angriffspfad (z.B. Relay Attack, Software Injection, OBD Zugriff).
- [x] **Phase 4: TARA Simulation & Ergebnis (Schritt 5)**
  - System berechnet Erfolg/Misserfolg basierend auf den gewählten Maßnahmen vs. Angriff (Rock-Paper-Scissors Prinzip mit ISO 21434 Parametern).
  - Feedback-Screen mit Punkten, Timer und Auswertung (z.B. "Angriff abgewehrt - Defender gewinnt").
- [x] **Phase 5: Difficulty Scaling (Asymmetrische Cybersecurity)**
  - Level 1: 3/5 Controls, 1 Angriff · Level 2: 3/6 Controls, 2 Angriffe · Level 3: 3/7 Controls, 3 Angriffe.
  - Hacker gewinnt bei ≥1 ungeblocktem Angriff; Defender nur bei vollständiger Abwehr.
  - Erweiterte Controls & Angriffe pro Level; Multi-Select Attacker-UI & KI ohne Duplikate.
