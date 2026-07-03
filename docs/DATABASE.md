# Datenmodell (Convex)

Schema: [`convex/schema.ts`](../convex/schema.ts). Jedes Dokument hat automatisch `_id` und `_creationTime` (letzteres dient als „createdAt"). `updatedAt` wird nur bei editierbaren Tabellen gesetzt.

## entries
Journaleinträge.
- `title`, `content`: string
- `type`: `gedanke | situation | lernnotiz | entscheidung | selbstreflexion | beratungsfall | methode | erkenntnis | frage | praxisfall`
- `categoryId`: optionaler Verweis auf `categories`
- `tags`: string[]
- `status`: `entwurf | aktiv | archiviert`
- `updatedAt`: number
- Indizes: `by_type`, `by_status`, Volltext `search_content` (auf `content`)

## entryLinks
Wissensverknüpfungen zwischen Einträgen (gerichtet, v0.2). Backlinks = Abfrage über `by_to`.
- `fromId`, `toId`: Verweise auf `entries`
- Indizes: `by_from`, `by_to`

## analyses
KI-Analysen (append-only, neueste zählt).
- `entryId`: Verweis auf `entries`
- Felder: `summary, mainTheme, emotionalState, coreQuestion, pattern, need, blindSpot, nextStep, suitableCategory, relevance, limits` (string)
- `reflectionQuestions`: string[] (drei)
- `rawOutput`: string (Rohantwort, für Fallback)
- `model`: string · `role`: optionaler Rollenname
- `ok`: boolean (`false` = JSON-Parsing fehlgeschlagen)
- Index: `by_entry`

## aiRoles
KI-Rollen inkl. editierbarer System-Prompts (v0.2/v0.6). 7 eingebaute Rollen, eigene ergänzbar.
- `slug, name, description, systemPrompt`: string
- `isBuiltIn`: boolean (eingebaute Rollen sind nicht löschbar, aber editierbar)
- `updatedAt`: number · Index: `by_slug`

## profile *(Singleton)*
- `values, interests, strengths, uncertainties, learningGoals, professionalDirection, currentFocus, preferredTone, vision`: string
- `updatedAt`: number

## settings *(Singleton)*
- `ollamaBaseUrl, ollamaModel, language, theme`: string
- `temperature, maxTokens`: number
- `updatedAt`: number

## categories
- `name, description, color`: string

## tags
- `name`: string · Index: `by_name` (Autocomplete-Registry)

## questions
Fragenbibliothek (eigene Kategorie-Taxonomie, nicht die Entry-Kategorien).
- `text, category, purpose, suitableFor`: string
- `depthLevel`: `leicht | mittel | tief`
- Index: `by_category`

## methods
- `name, description, goal, useCase, limits`: string
- `steps`: string[]

## consultingCases
- `title, description, clientContext, goal, currentSituation, notes`: string
- `status`: `offen | laufend | abgeschlossen`
- `phase`: optional `auftragsklaerung | analyse | zielklaerung | intervention | abschluss` (v0.3)
- `updatedAt`: number

## sessions
Sitzungen/Gesprächsprotokolle je Fall (v0.3).
- `caseId`: Verweis auf `consultingCases`
- `date`: number · `title, goal, protocol, insights, nextSteps`: string
- `phase`: optional (wie oben)
- `updatedAt`: number · Index: `by_case`

## caseEntryLinks
Fall ↔ Eintrag („zugehörige Einträge", v0.3).
- `caseId`, `entryId` · Indizes: `by_case`, `by_entry`

## lessons
Lernpfad Phase 1 (v0.4). Single-User → Fortschritt direkt am Datensatz.
- `order, phase`: number · `title, content, exercise, reflection`: string
- `done`: boolean · `completedAt`: optional number · Index: `by_order`

## goals
Ziele (v0.5).
- `title, description`: string · `targetDate`: optional number
- `status`: `aktiv | erreicht | verworfen` · `updatedAt`: number

## reviews
KI-Monatsrückblicke (v0.5, append-only; pro Monat zählt der neueste).
- `month`: string („YYYY-MM")
- `summary, emotionalCourse, patterns, progress, valuesDevelopment, recommendation`: string
- `themes`: string[] · `rawOutput, model`: string · `ok`: boolean
- Index: `by_month`

## Kaskaden beim Löschen
- Eintrag löschen → zugehörige Analysen, Entry-Links (beide Richtungen), Fall-Verknüpfungen
- Fall löschen → zugehörige Sitzungen, Fall-Verknüpfungen
