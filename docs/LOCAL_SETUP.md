# Lokales Setup (ausführlich)

Alles läuft lokal. Keine Cloud nötig.

## Voraussetzungen
- **Node.js ≥ 20** (getestet mit 24)
- **Ollama** – https://ollama.com/download
- ~5 GB Plattenplatz für das Standardmodell `qwen3`

## 1. Abhängigkeiten
```bash
npm install
```

## 2. Ollama vorbereiten
```bash
# Ollama läuft normalerweise als Hintergrunddienst. Falls nicht:
ollama serve

# Standardmodell holen (in neuem Terminal):
ollama pull qwen3
```
Prüfen: `ollama list` sollte `qwen3` zeigen.

## 3. Convex lokal starten
```bash
npx convex dev
```
Beim ersten Start nach der Deployment-Art fragen lassen und **lokales Deployment (ohne Account)** wählen. Das erzeugt/aktualisiert `.env.local` mit `NEXT_PUBLIC_CONVEX_URL`, generiert Typen unter `convex/_generated/` und pusht das Schema. **Dieses Terminal offen lassen** – es hält das lokale Backend am Laufen.

> Hinweis: `.env.local` ist maschinenlokal und nicht eingecheckt. Bei einem frischen Checkout einmal `npx convex dev` laufen lassen.

## 4. App starten
Neues Terminal:
```bash
npm run dev
```
Öffne **http://localhost:3000**. Beim ersten Laden werden Kategorien, Fragen, Methoden, KI-Rollen, Lernpfad-Lektionen, ein Standardprofil und Default-Einstellungen automatisch angelegt (idempotenter Seed).

## 5. Modell konfigurieren
Unter **Einstellungen**: Base URL, Modell, Temperatur, Max Tokens, Sprache und Theme. „Verbindung prüfen" listet installierte Modelle und warnt, falls das gewählte Modell fehlt.

## Zwei Prozesse
Im Betrieb laufen parallel:
- `npx convex dev` (lokales DB-Backend)
- `npm run dev` (Next.js)

## Fehlersuche
- **„Ollama nicht erreichbar"**: Läuft `ollama serve`? Stimmt die Base URL?
- **„Modell nicht gefunden"**: `ollama pull <modell>`.
- **Leere Daten / Query hängt**: Läuft `npx convex dev`?
- **„Antwort nicht strukturiert"**: kleineres/schwächeres Modell – „Neu analysieren" oder ein stärkeres Modell wählen.
