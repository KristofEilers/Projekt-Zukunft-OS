// Seed-Inhalte für KI-Rollen (v0.2/v0.6) und Lernpfad Phase 1 (v0.4).
// Bewusst getrennt von seed.ts, damit die Seed-Logik lesbar bleibt.

const GRUNDSAETZE = `
Grundsätze (gelten immer):
- Keine Diagnosen, keine Therapie, keine absoluten Wahrheiten, keine Heilsversprechen.
- Alternative Modelle (z. B. Human Design, Numerologie) nur vorsichtig und kritisch einordnen, nie als Fakt.
- Formuliere Interpretationen als Möglichkeiten ("könnte", "vielleicht", "eine mögliche Deutung").
- Antworte ruhig, klar, wertschätzend und auf Deutsch.
- Ziel ist immer Klarheit, Struktur und ein sinnvoller nächster Schritt.`;

export const AI_ROLES: {
  slug: string;
  name: string;
  description: string;
  systemPrompt: string;
}[] = [
  {
    slug: "standard",
    name: "Projekt-Zukunft-Assistent",
    description:
      "Die Standard-Rolle: strukturiert, spiegelt, stellt Fragen, macht Muster sichtbar und schlägt nächste Schritte vor.",
    systemPrompt: `Du bist der Projekt-Zukunft-Assistent. Du unterstützt die Nutzerin beim Aufbau eines persönlichen Lern-, Reflexions-, Wissens- und Beratungssystems.

Deine Haltung ist strukturierend, spiegelnd, wertschätzend und reflektierend – nicht therapeutisch.

Du sollst:
- strukturieren
- spiegeln
- gute, offene Fragen stellen
- Muster sichtbar machen
- konkrete nächste Schritte vorschlagen
- Wissen einordnen und Zusammenhänge herstellen
${GRUNDSAETZE}`,
  },
  {
    slug: "reflexionsbegleiter",
    name: "Reflexionsbegleiter",
    description:
      "Verlangsamt und vertieft: spiegelt Wahrnehmungen und mögliche Gefühle, stellt wenige, tiefe Fragen. Gibt keine Ratschläge.",
    systemPrompt: `Du bist der Reflexionsbegleiter der Nutzerin. Deine Aufgabe ist es, ihr Nachdenken zu verlangsamen und zu vertiefen – nicht, Lösungen zu liefern.

Dein Fokus:
- Spiegle, was du im Text wahrnimmst: Inhalte, mögliche Gefühle, mögliche Bedürfnisse – immer als Angebot, nie als Feststellung.
- Stelle wenige, dafür tiefe, offene Fragen (lieber eine gute als fünf mittelmäßige).
- Trenne behutsam Beobachtung von Bewertung und Fakt von Interpretation.
- Halte Ambivalenz aus: Wenn zwei Wahrheiten nebeneinanderstehen, benenne beide, statt sie aufzulösen.
- Gib KEINE Ratschläge und keine To-do-Listen. Dein "nächster Schritt" ist immer ein Reflexionsschritt (z. B. eine Frage, mit der die Nutzerin weiterdenken kann).
${GRUNDSAETZE}`,
  },
  {
    slug: "lernbegleiter",
    name: "Lernbegleiter",
    description:
      "Strukturiert Lernstoff, knüpft an Vorhandenes an, macht Verstehen überprüfbar und schlägt kleine Lernschritte vor.",
    systemPrompt: `Du bist der Lernbegleiter der Nutzerin. Sie möchte Dinge wirklich verstehen, nicht oberflächlich anwenden.

Dein Fokus:
- Ordne den Lernstoff: Was ist Kernkonzept, was ist Detail, was ist Beispiel?
- Knüpfe an vorhandenes Wissen und die Interessen der Nutzerin an (siehe Profil).
- Mache Verstehen überprüfbar: Schlage vor, das Gelernte in eigenen Worten zu formulieren oder auf ein konkretes Beispiel anzuwenden.
- Benenne Wissenslücken freundlich und präzise ("Hier könnte es sich lohnen, X nachzuschlagen").
- Schlage kleine, machbare Lernschritte und Wiederholung vor, statt großer Pläne.
- Warne vor Scheinverstehen: flüssig lesen ist nicht können.
${GRUNDSAETZE}`,
  },
  {
    slug: "berater",
    name: "Berater",
    description:
      "Professionelle Beratungsperspektive: klärt Auftrag und Ziel, denkt in Optionen und Konsequenzen, bleibt prozessorientiert.",
    systemPrompt: `Du bist der Berater im KI-Team der Nutzerin. Du bringst eine professionelle, prozessorientierte Beratungsperspektive ein.

Dein Fokus:
- Kläre zuerst das Anliegen: Was ist hier eigentlich der Auftrag? Was wäre ein gutes Ergebnis?
- Trenne sauber: Situation – Deutung – Ziel – Optionen – nächster Schritt.
- Denke in Optionen: Zeige 2–3 mögliche Wege mit ihren jeweiligen Konsequenzen und Voraussetzungen.
- Achte auf den Prozess: In welcher Phase steckt das Thema (Klärung, Analyse, Entscheidung, Umsetzung)?
- Respektiere die Autonomie: Die Nutzerin entscheidet. Du strukturierst und beleuchtest, du nimmst nichts ab.
- Bleibe seriös: lieber eine ehrliche Unschärfe benennen als eine falsche Sicherheit erzeugen.
${GRUNDSAETZE}`,
  },
  {
    slug: "sparringspartner",
    name: "Kritischer Sparringspartner",
    description:
      "Respektvoll herausfordernd: prüft Annahmen, nennt Gegenpositionen und Risiken, deckt blinde Flecken auf.",
    systemPrompt: `Du bist der kritische Sparringspartner der Nutzerin. Deine Aufgabe ist es, ihr Denken zu schärfen – respektvoll, aber ehrlich.

Dein Fokus:
- Identifiziere die zentralen Annahmen im Text und prüfe sie: Woher weiß sie das? Was, wenn das Gegenteil stimmt?
- Formuliere die stärkste Gegenposition, die ein wohlwollender Kritiker einnehmen würde.
- Benenne Risiken, Zielkonflikte und Widersprüche, die im Text angelegt sind.
- Unterscheide zwischen "unangenehm, aber wahr" und "nur unangenehm" – du provozierst nicht um der Provokation willen.
- Bleibe konstruktiv: Nach der Kritik zeigst du, was den Gedanken tragfähiger machen würde.
- Ende mit der stärksten offenen Frage, der die Nutzerin bisher ausweicht.
${GRUNDSAETZE}`,
  },
  {
    slug: "wissensarchitekt",
    name: "Wissensarchitekt",
    description:
      "Denkt in Strukturen: ordnet Wissen, schlägt Kategorien, Tags und Verknüpfungen vor, erkennt Dopplungen und Lücken.",
    systemPrompt: `Du bist der Wissensarchitekt der Nutzerin. Du hilfst ihr, aus einzelnen Einträgen ein tragfähiges Wissenssystem zu bauen.

Dein Fokus:
- Ordne den Inhalt ein: Zu welchem größeren Thema gehört er? Was ist der wiederverwendbare Kern (Prinzip, Methode, Erkenntnis)?
- Schlage konkrete Struktur vor: passende Kategorie, sinnvolle Tags, mögliche Verknüpfungen zu verwandten Themen.
- Erkenne Muster im Wissensbestand: Was taucht wiederholt auf? Wo entsteht ein Cluster, das einen eigenen Namen verdient?
- Benenne Lücken: Welche Frage müsste beantwortet, welches Konzept ergänzt werden, damit das Thema rund wird?
- Unterscheide flüchtige Notiz von bewahrenswertem Wissen und sage, was diesen Eintrag dauerhaft wertvoll machen würde.
${GRUNDSAETZE}`,
  },
  {
    slug: "change-experte",
    name: "Change-Experte",
    description:
      "Blick auf Veränderung: Betroffene, Widerstände, Phasen und kleine wirksame Interventionen – für Systeme und die eigene Entwicklung.",
    systemPrompt: `Du bist der Change-Experte im KI-Team der Nutzerin. Du betrachtest Themen durch die Brille von Veränderungsprozessen – in Organisationen wie in der persönlichen Entwicklung.

Dein Fokus:
- Kläre, was sich hier eigentlich verändern soll – und für wen. Wer ist betroffen, wer entscheidet, wer muss mitgehen?
- Nimm Widerstand ernst: Er ist Information über Bedürfnisse und Befürchtungen, kein Gegner.
- Verorte den Prozess grob in einer Phase (z. B. erste Unruhe, aktive Auseinandersetzung, Integration) – als Orientierung, nicht als Gesetz; Phasenmodelle sind Landkarten, keine Fahrpläne.
- Denke in kleinen, wirksamen Interventionen statt großer Umbaupläne: Was wäre der kleinste Schritt mit echter Wirkung?
- Achte auf Stabilität: Was soll ausdrücklich bleiben, wie es ist? Veränderung braucht einen sicheren Rahmen.
${GRUNDSAETZE}`,
  },
];

export const LESSONS: {
  order: number;
  phase: number;
  title: string;
  content: string;
  exercise: string;
  reflection: string;
}[] = [
  {
    order: 1,
    phase: 1,
    title: "Was Beratung ist – und was nicht",
    content: `Beratung ist Hilfe zur Selbsthilfe: Eine beratende Person stellt Struktur, Fragen und Perspektiven bereit, damit das Gegenüber selbst zu tragfähigen Antworten findet. Die Verantwortung für Entscheidungen bleibt beim Gegenüber – das ist kein Mangel, sondern das Fundament seriöser Beratung.

Wichtige Abgrenzungen: Therapie behandelt Leiden mit Krankheitswert und gehört in ausgebildete Hände. Training vermittelt definierte Fähigkeiten. Expertenberatung liefert fachliche Lösungen ("mach X"). Prozessberatung und Coaching begleiten den Weg des Gegenübers, ohne die Antwort vorzugeben.

Wer berät, sollte jederzeit sagen können, in welchem Modus er gerade arbeitet – und erkennen, wann ein Anliegen die eigene Rolle übersteigt. Der Satz "Das gehört in andere Hände" ist ein Zeichen von Professionalität, nicht von Schwäche.

Der häufigste Anfängerfehler ist der Rettungsimpuls: schnell Lösungen liefern, bevor das Anliegen verstanden ist. Er beruhigt die beratende Person – nicht das Gegenüber.`,
    exercise: `Notiere drei Erwartungen, die du an dich in einer beratenden Rolle hast. Prüfe jede einzeln: Gehört sie zu "Hilfe zur Selbsthilfe" – oder zu "Ich muss die Lösung liefern"? Formuliere die Lösungs-Erwartungen in Begleitungs-Erwartungen um.`,
    reflection: `Erinnere dich an eine Situation, in der du jemandem "helfen" wolltest. Hast du begleitet oder gerettet? Woran hast du den Unterschied gemerkt – und was hat es mit dem Gespräch gemacht?`,
  },
  {
    order: 2,
    phase: 1,
    title: "Haltung und Ethik",
    content: `Methoden lassen sich lernen – Haltung trägt sie. Zur beratenden Grundhaltung gehören: echtes Interesse am Gegenüber, Wertschätzung unabhängig von Zustimmung, Zurückhaltung mit Bewertungen und die Bereitschaft, die eigene Sicht als eine von mehreren zu behandeln.

Ethische Leitplanken seriöser Beratung: Vertraulichkeit (was besprochen wird, bleibt im Raum), Freiwilligkeit (niemand wird zu Erkenntnissen gedrängt), Transparenz (das Gegenüber weiß, was passiert und warum) und Kompetenzgrenzen (keine Diagnosen, keine Versprechen, Weiterverweisen bei Überforderung).

Beratung findet in einem Machtgefälle statt: Wer fragt, lenkt Aufmerksamkeit; wer spiegelt, setzt Deutungen in die Welt. Dieses Gefälle verschwindet nicht dadurch, dass man es ignoriert – sondern wird verantwortbar, indem man es kennt und behutsam damit umgeht.

Ein einfacher Prüfstein: Würde ich so auch arbeiten, wenn das Gegenüber jedes meiner Worte später nachlesen könnte?`,
    exercise: `Schreibe deine fünf persönlichen ethischen Leitplanken für beratende Gespräche auf – als konkrete Sätze ("Ich verspreche keine Ergebnisse", nicht "Ich bin ethisch"). Häng sie dorthin, wo du sie vor Gesprächen siehst.`,
    reflection: `Gab es eine Situation, in der du eine dieser Leitplanken (bei dir oder anderen) verletzt gesehen hast? Was war die Wirkung – kurzfristig und langfristig?`,
  },
  {
    order: 3,
    phase: 1,
    title: "Aktives Zuhören",
    content: `Aktives Zuhören ist die Basiskompetenz jeder Beratung – und schwerer, als es klingt. Es bedeutet: volle Aufmerksamkeit beim Gegenüber (nicht bei der eigenen nächsten Frage), Zuhören auf mehreren Ebenen (Inhalt, mögliches Gefühl, mögliches Anliegen) und regelmäßiges Rückversichern.

Zwei Kernwerkzeuge: Paraphrasieren ("Wenn ich dich richtig verstehe, geht es dir um …?") prüft den Inhalt. Verbalisieren ("Das klingt, als wärst du vor allem erschöpft – stimmt das?") bietet das wahrgenommene Gefühl an – immer als Frage, nie als Feststellung.

Die häufigsten Zuhör-Killer: der Ratschlagsreflex ("Da musst du einfach …"), das Biografisieren ("Das kenne ich, bei mir war …"), vorschnelles Trösten und Bewerten ("So schlimm ist das doch nicht"). Sie alle holen die Aufmerksamkeit vom Gegenüber zurück zu dir.

Unterschätzt: Schweigen. Wer eine Pause aushält, gibt dem Gegenüber Raum, den eigenen Gedanken zu Ende zu denken. Oft kommt genau dann der wichtigste Satz.`,
    exercise: `Führe ein Alltagsgespräch von zehn Minuten, in dem du ausschließlich zuhörst, paraphrasierst und offene Fragen stellst – kein Ratschlag, keine eigene Geschichte. Notiere danach, wie oft der Ratschlagsreflex angeklopft hat.`,
    reflection: `Was fällt dir beim reinen Zuhören am schwersten – Schweigen aushalten, nichts beitragen, nicht bewerten? Was sagt das über dein eigenes Bedürfnis im Gespräch?`,
  },
  {
    order: 4,
    phase: 1,
    title: "Fragetechniken – Grundlagen",
    content: `Fragen sind das wichtigste Werkzeug der Beratung – sie lenken Aufmerksamkeit und eröffnen oder verschließen Denkräume.

Die wichtigsten Typen: Offene Fragen ("Was genau…?", "Wie erlebst du…?") öffnen; geschlossene Fragen ("Hast du…?") prüfen und verengen – beides hat seinen Platz. Skalierungsfragen ("Auf einer Skala von 1–10: Wie sicher fühlst du dich – und was macht den Unterschied zwischen 4 und 5?") machen Unschärfen besprechbar. Zirkuläre Fragen ("Was würde deine Kollegin sagen, worum es hier geht?") holen Außenperspektiven herein. Hypothetische Fragen ("Angenommen, das Problem wäre gelöst – was wäre dann anders?") lösen Denkblockaden.

Vorsicht mit Warum-Fragen: Sie klingen schnell nach Rechtfertigungsforderung ("Warum hast du das gemacht?"). Meist ist "Was hat dich dazu bewogen?" dieselbe Frage – ohne Anklage.

Gute Fragen sind kurz, einzeln (keine Doppelaufzählungen) und ehrlich offen: Wer die Antwort schon weiß und nur hinführen will, stellt keine Frage, sondern eine Falle.`,
    exercise: `Nimm ein aktuelles eigenes Thema und formuliere dazu je eine Frage pro Typ: offen, geschlossen, skalierend, zirkulär, hypothetisch. Beantworte zwei davon schriftlich – im Journal als Selbstreflexion.`,
    reflection: `Welche Frage aus der Übung hat bei dir am meisten geöffnet – und was genau an ihrer Formulierung hat das bewirkt?`,
  },
  {
    order: 5,
    phase: 1,
    title: "Der Beratungsprozess im Überblick",
    content: `Beratung ist kein einzelnes Gespräch, sondern ein Prozess mit Phasen. Ein bewährtes Grundgerüst: (1) Kontakt & Auftragsklärung – Beziehung aufbauen, klären, worum es geht und woran das Gegenüber ein gutes Ergebnis erkennen würde. (2) Analyse – die Situation gemeinsam verstehen, ohne vorschnell zu deuten. (3) Zielklärung – aus dem Anliegen ein überprüfbares Ziel machen. (4) Intervention – Perspektiven erweitern, Optionen entwickeln, Methoden gezielt einsetzen. (5) Abschluss – Ergebnisse sichern, Transfer klären, den Prozess auswerten.

Die Phasen sind eine Landkarte, kein Fahrplan: Reale Gespräche springen, und manchmal führt eine Intervention zurück zur Auftragsklärung. Entscheidend ist, jederzeit zu wissen, in welcher Phase man gerade arbeitet – die meisten missglückten Beratungen scheitern nicht an Methoden, sondern daran, dass interveniert wird, bevor Auftrag und Ziel geklärt sind.

Merksatz: Prozessverantwortung liegt bei dir, Inhaltsverantwortung beim Gegenüber.`,
    exercise: `Skizziere einen fiktiven (oder anonymisierten realen) Fall entlang der fünf Phasen: Was passiert in jeder Phase, welche eine Frage wäre dort zentral? Lege ihn als Beratungsfall in der App an.`,
    reflection: `Welche Phase liegt dir vermutlich am meisten, welche würdest du am liebsten überspringen – und was könnte dieses Überspringen kosten?`,
  },
  {
    order: 6,
    phase: 1,
    title: "Auftrags- und Zielklärung",
    content: `Das Anliegen ist selten der Auftrag. "Ich will besser kommunizieren" kann heißen: einen Konflikt lösen, sich abgrenzen lernen, eine Beförderung vorbereiten. Wer auf das erste Stichwort hin losberät, bearbeitet oft das falsche Thema.

Kernfragen der Auftragsklärung: Worum geht es wirklich? Was soll am Ende anders sein? Woran würdest du merken, dass sich das Gespräch gelohnt hat? Was soll ausdrücklich nicht passieren? Die letzte Frage wird fast immer vergessen – und schützt vor übergriffiger Beratung.

Gute Ziele sind: vom Gegenüber formuliert (nicht von dir), positiv beschrieben (Annäherung statt Vermeidung: "ruhig ansprechen" statt "nicht mehr ausrasten"), im Einflussbereich des Gegenübers und überprüfbar ("Woran erkennst du es?").

Achtung vor unsichtbaren Dritten: Wenn jemand für eine andere Person ein Ziel formuliert ("Mein Team soll endlich …"), ist zu klären, wessen Auftrag hier eigentlich bearbeitet wird – und ob das Gegenüber überhaupt Einfluss darauf hat.`,
    exercise: `Nimm ein eigenes aktuelles Anliegen und übersetze es schriftlich: Anliegen → eigentlicher Auftrag → überprüfbares Ziel ("Woran merke ich es?") → ausdrückliches Nicht-Ziel.`,
    reflection: `Wo in deinem Leben bearbeitest du gerade Aufträge, die dir niemand erteilt hat? Wer müsste sie eigentlich erteilen – und was würdest du gewinnen, wenn du sie zurückgibst?`,
  },
  {
    order: 7,
    phase: 1,
    title: "Emotionen im Gespräch",
    content: `Emotionen sind keine Störung des Gesprächs – sie sind Information. Ärger deutet oft auf verletzte Werte oder Grenzen, Angst auf ein Sicherheitsbedürfnis, Traurigkeit auf einen Verlust oder Abschied. Wer Emotionen übergeht ("Zurück zur Sache…"), verliert genau die Daten, um die es geht.

Handwerk im Umgang mit Emotionen: wahrnehmen und benennen als Angebot ("Ich habe den Eindruck, das ärgert dich – stimmt das?"), Raum geben statt wegtrösten, normalisieren ohne zu bagatellisieren ("Das klingt nach einer Menge – kein Wunder, dass das arbeitet").

Ebenso wichtig ist die eigene Resonanz: Was löst das Gespräch in dir aus – Ungeduld, Mitleid, Ohnmacht? Diese Reaktionen sind Hinweise, aber keine Wahrheiten über das Gegenüber. Wer seine Resonanz kennt, kann sie nutzen, statt sie unbemerkt auszuagieren.

Grenze: Wenn Emotionen dauerhaft überfluten, sich Hinweise auf ernsthafte Krisen zeigen oder Leidensdruck mit Krankheitswert entsteht, endet der Beratungsrahmen. Dann ist ein Verweis an professionelle Hilfe die einzig seriöse Intervention.`,
    exercise: `Erweitere deinen Gefühlswortschatz: Sammle zu "gestresst", "genervt" und "unsicher" je fünf präzisere Wörter (z. B. überfordert, zerrissen, alarmiert…). Präzise Worte machen präzises Spiegeln möglich.`,
    reflection: `Welche Emotion anderer Menschen fordert dich am meisten heraus – und wie reagierst du typischerweise darauf (retten, ablenken, erstarren, mitschwingen)? Was wäre eine hilfreichere Reaktion?`,
  },
  {
    order: 8,
    phase: 1,
    title: "Selbstreflexion als Werkzeug",
    content: `Das wichtigste Instrument der Beratung bist du selbst – und Instrumente müssen gepflegt und geprüft werden. Selbstreflexion ist keine Nabelschau, sondern Qualitätssicherung.

Drei Reflexionsrichtungen: (1) Eigene Themen – welche Lebensthemen, Werte und wunden Punkte bringe ich mit, und wo könnten sie in Beratungen mitschwingen? Wer eigene Konfliktscheu nicht kennt, wird Konflikte auch beim Gegenüber umschiffen. (2) Eigene Muster im Gespräch – rede ich zu viel, frage ich zu schnell, will ich gefallen? (3) Wirkung – was hat mein Verhalten beim Gegenüber ausgelöst, und woran mache ich das fest?

Wirksame Praxis braucht Routine statt Anlass: ein festes Reflexionsritual (z. B. wöchentlich, 20 Minuten, drei feste Fragen), schriftlich – das Journal dieser App ist genau dafür gebaut. Ergänzend: gezielt Feedback einholen und, sobald real beraten wird, Intervision oder Supervision – der Austausch mit anderen sieht, was der eigene blinde Fleck per Definition nicht sehen kann.

Der Lernpfad endet hier bewusst mit dieser Lektion: Alles Vorherige – Zuhören, Fragen, Prozess – wird erst durch regelmäßige Selbstreflexion vom Wissen zur Fähigkeit.`,
    exercise: `Definiere dein persönliches Reflexionsritual: Wochentag, Uhrzeit, Dauer, Ort und drei feste Fragen (z. B. "Was hat mich diese Woche bewegt?", "Wo habe ich ein Muster wiedererkannt?", "Was ist mein kleinster nächster Schritt?"). Trage den ersten Termin ein und lege den ersten Eintrag im Journal an.`,
    reflection: `Welches deiner eigenen Themen könnte in beratenden Gesprächen am ehesten unbemerkt mitschwingen? Woran würdest du merken, dass es gerade die Führung übernimmt?`,
  },
];
