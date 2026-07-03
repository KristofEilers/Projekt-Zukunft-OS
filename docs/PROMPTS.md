# Prompts

Prompts sind vom UI-Code getrennt: statische Templates in `lib/prompts/`, editierbare Rollen-Prompts in der Datenbank (`aiRoles`).

## System-Prompts: die KI-Rollen (Promptverwaltung)

Seit v0.2/v0.6 ist der System-Prompt rollenbasiert. Sieben eingebaute Rollen werden geseedet (`convex/seedContent.ts`) und sind unter **Einstellungen → KI-Rollen & Prompts** editierbar; eigene Rollen können ergänzt werden:

| Rolle | Fokus |
| --- | --- |
| Projekt-Zukunft-Assistent (Standard) | strukturieren, spiegeln, Muster, nächste Schritte |
| Reflexionsbegleiter | verlangsamen, vertiefen, keine Ratschläge |
| Lernbegleiter | Lernstoff ordnen, Verstehen prüfbar machen |
| Berater | Auftrag/Ziel, Optionen mit Konsequenzen, Prozess |
| Kritischer Sparringspartner | Annahmen prüfen, Gegenpositionen, blinde Flecken |
| Wissensarchitekt | Kategorien, Tags, Verknüpfungen, Wissenslücken |
| Change-Experte | Betroffene, Widerstände, Phasen, kleine Interventionen |

Alle Rollen teilen einen ethischen Grundsatz-Block (keine Diagnosen, keine absoluten Wahrheiten, alternative Modelle kritisch, Interpretationen als Möglichkeiten). `lib/prompts/system.ts` hält den Standard-Prompt zusätzlich als Code-Fallback, falls keine Rolle übergeben wird.

## Analyse-Prompt (User-Message)

[`lib/prompts/analysis.ts`](../lib/prompts/analysis.ts) baut aus: serialisiertem **Profil** (leere Felder weggelassen, `profile-serializer.ts`), **Ton** und **Antwortsprache**, **Eintragstyp** + **Eintragstext** und der **Kategorienliste** (die KI wählt genau eine für `suitableCategory`).

### Ausgabe-Kontrakt (12 Felder)
Erzwungen über JSON-Schema (`lib/analysis-schema.ts`, Zod → `z.toJSONSchema`) an Ollamas `format`:
`summary, mainTheme, emotionalState, coreQuestion, pattern, need, blindSpot, reflectionQuestions[3], nextStep, suitableCategory, relevance, limits`.

## Monatsrückblick-Prompt (v0.5)

[`lib/prompts/review.ts`](../lib/prompts/review.ts): Einträge eines Monats (max. 30, Auszüge à ~350 Zeichen, inkl. Analyse-Hauptthemen) + Profil → Rückblick. Kontrakt (`lib/review-schema.ts`): `summary, themes[], emotionalCourse, patterns, progress, valuesDevelopment, recommendation`.

## Robustheit (beide Pipelines)

1. `format`=JSON-Schema erzwingt gültiges JSON per Grammatik.
2. `think: false` verhindert qwen3-`<think>`-Blöcke.
3. Defensive Bereinigung (`<think>`, Code-Zäune, Text ums JSON) in der Route.
4. **Zod-Validierung**; bei Fehler **ein Retry**.
5. Scheitert es weiterhin: Rohausgabe mit `ok:false` speichern → UI zeigt Rohtext + Hinweis.
