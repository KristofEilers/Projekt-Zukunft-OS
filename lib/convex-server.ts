import { ConvexHttpClient } from "convex/browser";

// Server-seitiger Convex-Client für die Next.js-Route (z. B. /api/analyze).
// Liest/schreibt gegen das lokale Deployment aus .env.local.
export function getConvexClient() {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!url) {
    throw new Error(
      "NEXT_PUBLIC_CONVEX_URL fehlt. Läuft `npx convex dev`? (.env.local prüfen)",
    );
  }
  return new ConvexHttpClient(url);
}
