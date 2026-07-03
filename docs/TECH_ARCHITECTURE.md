# Technische Architektur

## Stack
- **Next.js 16** (App Router, React 19, TypeScript strict)
- **Tailwind CSS v4** + **shadcn/ui** + **lucide-react**
- **Convex** (lokales Deployment) als Backend/Datenbank
- **Ollama** (lokal) als KI-Schnittstelle
- **Zod** für Validierung

## Modultrennung
| Schicht | Ort |
| --- | --- |
| UI-Bausteine | `components/`, `components/ui/` (shadcn) |
| Feature-Komponenten | `features/*` (entries, analysis, consulting) |
| Seiten / Routing | `app/(app)/*` |
| Datenbank | `convex/*` (Schema, Queries, Mutations, Seed) |
| KI-Services | `lib/ollama/` |
| Prompts | `lib/prompts/` |
| Business-Logik / Typen | `lib/` |
| Wissensinhalte | `knowledge/` |
| Dokumentation | `docs/` |

## Zentrale Architekturentscheidung: Wo läuft die KI?
Der Ollama-Aufruf läuft in **Next.js-Server-Routen** (`app/api/analyze/route.ts` für Eintrags-Analysen, `app/api/review/route.ts` für Monatsrückblicke), **nicht** in einer Convex-Action.

Grund: Ollama ist nur unter `localhost:11434` erreichbar. Eine Cloud- oder self-hosted-Docker-Convex-Runtime käme später nicht mehr an dieses localhost heran. Indem der KI-Aufruf in Next.js liegt, überlebt die Analyse die spätere Migration ohne Umbau. Convex bleibt reine Datenhaltung.

## Analysefluss
```
Browser (Klick „Analysieren", Rolle gewählt)
  → POST /api/analyze { entryId, roleId? }
     → Server liest Eintrag + Profil + Settings + Kategorien + Rolle aus Convex (ConvexHttpClient)
     → System-Prompt = Rollen-Prompt (aiRoles) bzw. Code-Fallback; User-Prompt aus lib/prompts
     → POST http://localhost:11434/api/chat  (format=JSON-Schema, think:false)
     → Zod-Validierung  → bei Fehler 1x Retry  → sonst Fallback (ok:false)
     → schreibt Analyse via Convex-Mutation
  → reaktive Query (useQuery) im Browser aktualisiert das Panel automatisch
```
Der Monatsrückblick (`/api/review { month }`) folgt demselben Muster über die Einträge eines Monats (Schema: `lib/review-schema.ts`, Prompt: `lib/prompts/review.ts`, Ergebnis in `reviews`).

## Weitere Bausteine (v0.2–v1.0)
- **Globale Suche**: Volltext-Index auf `entries.content` + ⌘K-Command-Dialog (`components/global-search.tsx`)
- **Wissensverknüpfungen**: `entryLinks` mit Backlinks (`features/entries/entry-links.tsx`)
- **Fälle**: Sitzungen (`sessions`), Prozessphasen, Fall↔Eintrag (`caseEntryLinks`)
- **Export**: client-seitiges Markdown (`lib/export.ts`) — Daten sind lokal, eine Server-Route wäre Umweg
- **Lernpfad**: `lessons` (geseedet), Fortschritt am Datensatz
- **Entwicklung**: Aggregationen client-seitig aus `entries`/`analyses`, Ziele (`goals`), Rückblicke (`reviews`)

## Reaktivität
Das Frontend nutzt Convex `useQuery`/`useMutation`. Sobald die Server-Route eine Analyse schreibt, aktualisiert sich die Detailansicht ohne manuelles Neuladen.

## Seed
`convex/seed.ts` ist idempotent und wird beim ersten App-Start über `components/seed-gate.tsx` aufgerufen (Kategorien, Fragen, Methoden, Standardprofil, Default-Settings).
