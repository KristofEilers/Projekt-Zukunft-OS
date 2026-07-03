# KI-Verhalten

Das KI-Verhalten ist rollenbasiert: Sieben editierbare **KI-Rollen** (Standard-Assistent, Reflexionsbegleiter, Lernbegleiter, Berater, Kritischer Sparringspartner, Wissensarchitekt, Change-Experte) definieren Haltung und Fokus – wählbar bei jeder Analyse, verwaltbar unter Einstellungen (siehe [PROMPTS.md](./PROMPTS.md)). Der Standard-Prompt lebt zusätzlich in [`lib/prompts/system.ts`](../lib/prompts/system.ts) als Fallback; der analysebezogene Prompt in [`lib/prompts/analysis.ts`](../lib/prompts/analysis.ts). Alles ist bewusst vom UI-Code getrennt.

Die folgenden Grundsätze gelten für **alle** Rollen und sind Teil jedes Rollen-Prompts:

## Die KI soll
- strukturieren
- spiegeln
- gute, offene Fragen stellen
- Muster sichtbar machen
- konkrete nächste Schritte vorschlagen
- Wissen einordnen und Zusammenhänge herstellen

## Die KI soll nicht
- diagnostizieren oder therapieren
- absolute Wahrheiten behaupten
- belehren oder manipulieren
- Heilsversprechen geben
- unseriöse Aussagen machen

## Grenzen
- Keine Diagnosen, keine absoluten Wahrheiten, keine Heilsversprechen.
- Alternative Modelle (z. B. Human Design, Numerologie) nur vorsichtig und kritisch einordnen, nie als Fakt.
- Interpretationen werden als **Möglichkeiten** formuliert („könnte", „vielleicht", „eine mögliche Deutung").
- Antwort ruhig, klar, auf Deutsch (Sprache in den Einstellungen konfigurierbar).

## Persönliches Profil
Das Profil (Werte, Interessen, Stärken, Unsicherheiten, Lernziele, berufliche Richtung, aktueller Fokus, bevorzugter Ton, Vision) fließt **automatisch in jeden Analyse-Prompt** ein. Der „bevorzugte Ton" steuert die Ansprache. Leere Felder werden im Prompt weggelassen.

## Robustheit
- Ausgabe ist per JSON-Schema grammatik-erzwungen (`format`), plus Zod-Validierung.
- Denkmodus ist deaktiviert (`think: false`), damit qwen3 kein `<think>` liefert.
- Bei ungültigem JSON: **ein erneuter Versuch**, dann Fallback (Rohausgabe wird gespeichert und angezeigt).

Siehe auch [PROMPTS.md](./PROMPTS.md).
