import { mutation } from "./_generated/server";
import { AI_ROLES, LESSONS } from "./seedContent";

// Idempotenter Seed: füllt nur, was noch leer ist. Wird beim ersten App-Start
// automatisch aufgerufen (SeedGate) und kann gefahrlos erneut laufen.

const CATEGORIES: { name: string; description: string; color: string }[] = [
  { name: "Beratung", description: "Beratungsverständnis, Haltung, Prozess.", color: "#7c8aa5" },
  { name: "Psychologie", description: "Psychologische Grundlagen und Modelle.", color: "#8a7ca5" },
  { name: "Kommunikation", description: "Gespräch, Sprache, Wirkung.", color: "#5f9ea0" },
  { name: "Change Management", description: "Veränderung in Menschen und Systemen.", color: "#a5887c" },
  { name: "KI", description: "Künstliche Intelligenz als Werkzeug und Thema.", color: "#7ca58a" },
  { name: "Human Design", description: "Alternatives Modell – kritisch eingeordnet.", color: "#a57c94" },
  { name: "Numerologie", description: "Alternatives Modell – kritisch eingeordnet.", color: "#9a8aa5" },
  { name: "Selbstreflexion", description: "Blick auf das eigene Denken und Fühlen.", color: "#7c9aa5" },
  { name: "Praxisfälle", description: "Konkrete Fälle und Situationen.", color: "#a5977c" },
  { name: "Methoden", description: "Werkzeuge und Vorgehensweisen.", color: "#8a95a5" },
  { name: "Beruflicher Weg", description: "Richtung, Rolle, nächste Schritte.", color: "#7ca5a0" },
  { name: "Persönlichkeitsentwicklung", description: "Wachstum und Reifung.", color: "#a58a7c" },
  { name: "Lernen", description: "Verstehen, Vertiefen, Behalten.", color: "#8aa57c" },
  { name: "Entscheidungen", description: "Optionen, Kriterien, Mut zur Wahl.", color: "#a57c7c" },
  { name: "Werte", description: "Was wirklich zählt.", color: "#a5a17c" },
  { name: "Emotionen", description: "Gefühle wahrnehmen und einordnen.", color: "#a57c8a" },
  { name: "Ziele", description: "Wohin es gehen soll.", color: "#7c85a5" },
];

const QUESTIONS: {
  text: string;
  category: string;
  purpose: string;
  depthLevel: "leicht" | "mittel" | "tief";
  suitableFor: string;
}[] = [
  { text: "Was ist gerade wirklich die zentrale Frage?", category: "Klarheit", purpose: "Kern freilegen", depthLevel: "mittel", suitableFor: "Selbstreflexion, Beratung" },
  { text: "Was ist Fakt, was ist Interpretation?", category: "Klarheit", purpose: "Wahrnehmung von Deutung trennen", depthLevel: "mittel", suitableFor: "Selbstreflexion, Entscheidung" },
  { text: "Welche Annahme steckt hinter deinem Gedanken?", category: "Klarheit", purpose: "Grundannahmen sichtbar machen", depthLevel: "tief", suitableFor: "Selbstreflexion" },
  { text: "Was würde dir mehr Klarheit geben?", category: "Klarheit", purpose: "Nächsten Klärungsschritt finden", depthLevel: "leicht", suitableFor: "Alltag, Beratung" },
  { text: "Was brauchst du, um dich sicherer zu fühlen?", category: "Sicherheit", purpose: "Bedürfnis nach Sicherheit benennen", depthLevel: "mittel", suitableFor: "Selbstreflexion, Change" },
  { text: "Welche Entscheidung vermeidest du gerade?", category: "Entscheidung", purpose: "Vermeidung aufdecken", depthLevel: "tief", suitableFor: "Entscheidung, Beratung" },
  { text: "Was wäre der kleinste nächste Schritt?", category: "Entscheidung", purpose: "Handlung ermöglichen", depthLevel: "leicht", suitableFor: "Alltag, Beratung" },
  { text: "Welche Information fehlt dir noch?", category: "Lernen", purpose: "Wissenslücke erkennen", depthLevel: "leicht", suitableFor: "Lernen, Entscheidung" },
  { text: "Was möchtest du besser verstehen?", category: "Lernen", purpose: "Lernrichtung schärfen", depthLevel: "mittel", suitableFor: "Lernen" },
  { text: "Welcher nächste Schritt bringt dich deinem beruflichen Ziel näher?", category: "Beruflicher Weg", purpose: "Berufliche Ausrichtung konkretisieren", depthLevel: "mittel", suitableFor: "Beruflicher Weg" },
  { text: "Worauf kannst du vertrauen, das du schon kannst?", category: "Selbstvertrauen", purpose: "Ressourcen aktivieren", depthLevel: "mittel", suitableFor: "Selbstvertrauen, Change" },
  { text: "Was braucht dein Gegenüber gerade wirklich?", category: "Beratung", purpose: "Perspektive des Gegenübers einnehmen", depthLevel: "tief", suitableFor: "Beratung, Kommunikation" },
  { text: "Was hält das System gerade davon ab, sich zu verändern?", category: "Change Management", purpose: "Widerstände verstehen", depthLevel: "tief", suitableFor: "Change Management" },
  { text: "Wie möchtest du wirken – und wie kommt es an?", category: "Kommunikation", purpose: "Selbst- und Fremdbild abgleichen", depthLevel: "mittel", suitableFor: "Kommunikation" },
  { text: "Was wäre eine alternative Perspektive?", category: "Kommunikation", purpose: "Perspektivwechsel anstoßen", depthLevel: "mittel", suitableFor: "Beratung, Selbstreflexion" },
  { text: "Wo spürst du diese Blockade – und was will sie dir sagen?", category: "Emotionale Blockade", purpose: "Emotion als Signal lesen", depthLevel: "tief", suitableFor: "Selbstreflexion, Emotionen" },
];

const METHODS: {
  name: string;
  description: string;
  goal: string;
  useCase: string;
  limits: string;
  steps: string[];
}[] = [
  {
    name: "Aktives Zuhören",
    description: "Aufmerksames, wertschätzendes Zuhören ohne vorschnelles Bewerten.",
    goal: "Verstehen, was wirklich gemeint ist, und Vertrauen schaffen.",
    useCase: "Gesprächseinstieg, schwierige Themen, Beratung.",
    limits: "Ersetzt keine fachliche Klärung; kann bei Zeitdruck oberflächlich werden.",
    steps: ["Ungeteilte Aufmerksamkeit geben", "Mit eigenen Worten zusammenfassen", "Nachfragen statt bewerten", "Pausen aushalten"],
  },
  {
    name: "Spiegeln",
    description: "Das Gesagte oder das wahrgenommene Gefühl behutsam zurückgeben.",
    goal: "Selbstwahrnehmung fördern, Gehörtes überprüfbar machen.",
    useCase: "Reflexionsgespräche, emotionale Themen.",
    limits: "Nur als Angebot, nie als Diagnose; sparsam einsetzen.",
    steps: ["Beobachtung benennen", "Vermutetes Gefühl als Möglichkeit anbieten", "Rückmeldung des Gegenübers abwarten"],
  },
  {
    name: "Reframing",
    description: "Einen Sachverhalt in einen neuen, hilfreicheren Deutungsrahmen stellen.",
    goal: "Handlungsspielraum und alternative Sichtweisen eröffnen.",
    useCase: "Festgefahrene Situationen, negative Selbstbewertungen.",
    limits: "Kein Schönreden; die Realität muss anschlussfähig bleiben.",
    steps: ["Aktuellen Rahmen benennen", "Nach Ausnahmen/Ressourcen suchen", "Alternativen Rahmen anbieten", "Passung prüfen"],
  },
  {
    name: "Werteklärung",
    description: "Herausarbeiten, welche Werte in einer Situation wirklich zählen.",
    goal: "Entscheidungen an eigenen Werten ausrichten.",
    useCase: "Entscheidungen, Sinnfragen, berufliche Ausrichtung.",
    limits: "Werte können in Konflikt stehen; kein eindeutiges Rezept.",
    steps: ["Situation beschreiben", "Beteiligte Werte sammeln", "Priorisieren", "Konsequenzen ableiten"],
  },
  {
    name: "Zielklärung",
    description: "Ein vages Anliegen in ein konkretes, überprüfbares Ziel überführen.",
    goal: "Richtung und Messbarkeit schaffen.",
    useCase: "Projektstart, Coaching, Lernvorhaben.",
    limits: "Ziele können sich ändern; regelmäßig prüfen.",
    steps: ["Anliegen formulieren", "Konkretisieren (woran erkennbar?)", "Realismus prüfen", "Ersten Schritt festlegen"],
  },
  {
    name: "Perspektivwechsel",
    description: "Eine Situation bewusst aus einer anderen Rolle betrachten.",
    goal: "Blinde Flecken verringern, Empathie erhöhen.",
    useCase: "Konflikte, Beratung, Stakeholder-Situationen.",
    limits: "Bleibt eine Annahme über andere, keine Gewissheit.",
    steps: ["Andere Rolle wählen", "Deren Interessen/Gefühle beschreiben", "Neue Einsichten festhalten"],
  },
  {
    name: "Entscheidungsanalyse",
    description: "Optionen strukturiert nach Kriterien abwägen.",
    goal: "Eine begründete, tragfähige Entscheidung vorbereiten.",
    useCase: "Wichtige Weggabelungen mit mehreren Optionen.",
    limits: "Zahlen ersetzen kein Bauchgefühl; Kriterien sind subjektiv.",
    steps: ["Optionen sammeln", "Kriterien festlegen", "Bewerten", "Bauchgefühl abgleichen", "Entscheiden"],
  },
  {
    name: "Reflexionsjournal",
    description: "Regelmäßiges schriftliches Nachdenken über Erlebtes.",
    goal: "Muster erkennen und Lernen verankern.",
    useCase: "Kontinuierliche Selbstentwicklung.",
    limits: "Wirkt nur bei Regelmäßigkeit; kann grübellastig werden.",
    steps: ["Situation notieren", "Gedanken/Gefühle festhalten", "Erkenntnis ableiten", "Nächsten Schritt benennen"],
  },
  {
    name: "Change-Kurve",
    description: "Typische emotionale Phasen in Veränderungsprozessen.",
    goal: "Reaktionen auf Veränderung einordnen und begleiten.",
    useCase: "Change Management, persönliche Umbrüche.",
    limits: "Modell, kein starrer Ablauf; Phasen sind nicht linear.",
    steps: ["Aktuelle Phase verorten", "Bedürfnis der Phase benennen", "Passende Unterstützung wählen"],
  },
  {
    name: "Stakeholder-Analyse",
    description: "Beteiligte, ihre Interessen und ihren Einfluss erfassen.",
    goal: "Ein Vorhaben tragfähig und anschlussfähig gestalten.",
    useCase: "Veränderungsvorhaben, Projekte, Beratung.",
    limits: "Momentaufnahme; Interessen ändern sich.",
    steps: ["Beteiligte auflisten", "Interessen notieren", "Einfluss/Betroffenheit einschätzen", "Umgang je Gruppe planen"],
  },
];

const DEFAULT_PROFILE = {
  values: "Struktur, Sicherheit, Tiefe, Ordnung, Priorisierung, seriöses und fundiertes Arbeiten",
  interests: "Beratung, Change Management, Psychologie, Kommunikation, Persönlichkeitsmodelle, KI, Human Design, Numerologie",
  strengths: "",
  uncertainties: "",
  learningGoals: "Dinge wirklich verstehen statt oberflächlich anwenden; Menschen langfristig professionell begleiten können",
  professionalDirection: "Aufbau einer fundierten, seriösen Beratungs- und Begleitungspraxis",
  currentFocus: "Aufbau des persönlichen Lern-, Reflexions- und Wissenssystems",
  preferredTone: "ruhig, klar, wertschätzend, strukturierend, auf Augenhöhe – nicht belehrend",
  vision: "Menschen professionell begleiten, ohne unseriös oder beliebig zu wirken; alternative Modelle wie Human Design und Numerologie kritisch-reflektiert einordnen",
};

const DEFAULT_SETTINGS = {
  ollamaBaseUrl: "http://localhost:11434",
  ollamaModel: "qwen3",
  temperature: 0.4,
  maxTokens: 1200,
  language: "Deutsch",
  theme: "system",
};

export const seed = mutation({
  args: {},
  handler: async (ctx) => {
    const result: Record<string, number | string> = {};

    if ((await ctx.db.query("categories").first()) === null) {
      for (const c of CATEGORIES) await ctx.db.insert("categories", c);
      result.categories = CATEGORIES.length;
    }
    if ((await ctx.db.query("questions").first()) === null) {
      for (const q of QUESTIONS) await ctx.db.insert("questions", q);
      result.questions = QUESTIONS.length;
    }
    if ((await ctx.db.query("methods").first()) === null) {
      for (const m of METHODS) await ctx.db.insert("methods", m);
      result.methods = METHODS.length;
    }
    if ((await ctx.db.query("profile").first()) === null) {
      await ctx.db.insert("profile", { ...DEFAULT_PROFILE, updatedAt: Date.now() });
      result.profile = "created";
    }
    if ((await ctx.db.query("settings").first()) === null) {
      await ctx.db.insert("settings", { ...DEFAULT_SETTINGS, updatedAt: Date.now() });
      result.settings = "created";
    }
    if ((await ctx.db.query("aiRoles").first()) === null) {
      for (const r of AI_ROLES) {
        await ctx.db.insert("aiRoles", {
          ...r,
          isBuiltIn: true,
          updatedAt: Date.now(),
        });
      }
      result.aiRoles = AI_ROLES.length;
    }
    if ((await ctx.db.query("lessons").first()) === null) {
      for (const l of LESSONS) {
        await ctx.db.insert("lessons", { ...l, done: false });
      }
      result.lessons = LESSONS.length;
    }

    return result;
  },
});
