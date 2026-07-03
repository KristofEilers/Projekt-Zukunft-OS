# Projekt Zukunft OS

Ein **lokales, privates** Lern-, Reflexions-, Wissens- und Beratungssystem. Kein Chatbot, kein reines Notiz-Tool – ein persönliches „Betriebssystem" für Entwicklung und Beratungsvorbereitung. Alle Daten bleiben auf deiner Maschine, die KI läuft lokal über Ollama.

> Version 1.0 · Next.js 16 · Convex (lokal) · Ollama · shadcn/ui

## Funktionen

- **Journal** – Einträge in 10 Typen, Kategorien, Tags, Status, Filter, Markdown-Export
- **KI-Analyse** – jeder Eintrag in 12 Dimensionen (Muster, Bedürfnis, blinder Fleck, Reflexionsfragen, nächster Schritt …), strukturiert gespeichert
- **KI-Team mit 7 Rollen** – Standard-Assistent, Reflexionsbegleiter, Lernbegleiter, Berater, Kritischer Sparringspartner, Wissensarchitekt, Change-Experte; Prompts editierbar, eigene Rollen möglich
- **Wissenssystem** – Kategorien-Ansicht, Verknüpfungen zwischen Einträgen, Backlinks, globale ⌘K-Volltextsuche
- **Beratungsfälle** – Fälle mit Prozessphasen, Sitzungen (Gesprächsprotokolle, Erkenntnisse, nächste Schritte), verknüpfte Einträge, Markdown-Export
- **Entwicklung** – Muster über Zeit, Ziele, KI-Monatsrückblicke (inkl. Werteentwicklung)
- **Lernpfad** – Phase 1: 8 Lektionen Beratungs-Grundlagen mit Übungen, Reflexionsaufgaben und Fortschritt
- **Fragen- & Methodenbibliothek** – vorbefüllt, Methoden erweiterbar
- **Beratungshandbuch** – 16 Kapitel in `knowledge/consulting-handbook/` (inkl. kritischer Einordnung alternativer Modelle)
- **Profil & Einstellungen** – persönlicher Kontext fließt in jeden Prompt; Ollama-Modell, Parameter, Sprache, Theme

## Voraussetzungen

- **Node.js ≥ 20**
- **Ollama** – https://ollama.com/download
- ~5 GB Platz für das Standardmodell `qwen3`

## Schnellstart

```bash
# 1. Abhängigkeiten
npm install

# 2. KI-Modell holen (Ollama muss laufen)
ollama pull qwen3

# 3. Convex lokal starten – beim ersten Mal „lokales Deployment (ohne Account)" wählen.
#    Terminal offen lassen.
npx convex dev

# 4. In einem ZWEITEN Terminal die App starten
npm run dev
```

Öffne **http://localhost:3000**. Kategorien, Fragen, Methoden, KI-Rollen, Lektionen, Standardprofil und Einstellungen werden beim ersten Laden automatisch angelegt (idempotenter Seed).

### Modell konfigurieren

Unter **Einstellungen** → Base URL, Modell, Temperatur, Max Tokens, Sprache, Theme. „Verbindung prüfen" listet installierte Modelle. Standard ist `qwen3` bei `http://localhost:11434`. Dort lassen sich auch die **KI-Rollen und ihre Prompts** verwalten.

> Es laufen zwei Prozesse parallel: `npx convex dev` (lokale DB) und `npm run dev` (App).

## Projektstruktur

```
app/            Seiten (App Router) + api/analyze + api/review (KI-Routen)
components/     UI (shadcn) + App-Bausteine (Sidebar, Suche, …)
features/       Feature-Komponenten (entries, analysis, consulting, methods, settings, development)
convex/         Schema, Queries/Mutations, Seeds
lib/ollama/     Ollama-Service
lib/prompts/    KI-Prompts (getrennt vom UI)
knowledge/      Beratungshandbuch (16 Kapitel)
docs/           Dokumentation
```

## Dokumentation

- [Vision](docs/PROJECT_VISION.md) · [KI-Verhalten](docs/AI_BEHAVIOR.md) · [Architektur](docs/TECH_ARCHITECTURE.md)
- [Datenmodell](docs/DATABASE.md) · [Prompts](docs/PROMPTS.md) · [Lokales Setup](docs/LOCAL_SETUP.md) · [Roadmap](docs/ROADMAP.md)

## Bekannte Einschränkungen

- Nutzung für **eine** Person, ohne Login (lokal, kein Auth).
- Analyse-/Rückblick-Dauer hängt von Modell und Hardware ab (~20–40 s lokal). Kleine Modelle können schwächeres Deutsch/JSON liefern – dann greift die Fallback-Anzeige (Rohausgabe wird gespeichert).
- Der Verknüpfungs-Graph ist als Liste umgesetzt (Visualisierung: siehe Roadmap „Nach 1.0").
- Die KI ist ein Reflexionswerkzeug – **keine** Diagnose, Therapie oder absolute Wahrheit.

## Nächste Schritte

Ideen nach 1.0 in der [Roadmap](docs/ROADMAP.md): PDF-Export, Lernpfad Phase 2, Verknüpfungs-Graph, Markdown-Import, Convex self-hosted (Docker), Reflexions-Reminder.
