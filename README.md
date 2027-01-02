# Året i kod

Grupp 3: Daniel, Bryan, Lumi och Raul.

Appen visar hur någons år på GitHub har sett ut.

Länk: https://u07-group3.netlify.app/?live

## Vem gjorde vad

| Namn | Del |
|---|---|
| Daniel | GitHub på riktigt |
| Bryan | Skribenten |
| Lumi | Statistiken |
| Raul | Sparade år |

## Så kör du appen

```
npm install
npm run dev
```

Utan nycklar körs appen med falsk data.

Vill du se riktig data, kopiera `.env.example` till `.env` och lägg in din egen `GITHUB_TOKEN` och `OPENROUTER_API_KEY`. Starta om `npm run dev` och lägg till `?live` i adressen, till exempel `localhost:5173/?live#/u/ditt-github-namn`.

## Arkitektur

Koden är uppdelad i tre mappar. `domain` har typerna, reglerna och portarna. Statistiken ligger i `domain/stats.ts`. Där räknas bästa dagen, längsta sviten och mest använda språket ut, bara från datan appen redan har, utan att hämta något. `data` har adaptrarna som hämtar eller sparar data, och `ui` visar sidan. `domain` importerar ingenting från `data` eller `ui`, och ESLint säger ifrån om någon försöker. Bara `main.ts` känner till alla delar och kopplar ihop dem.

En port är en typ i `domain` som säger vad appen behöver, till exempel `GitHubSource`, `Writer` och `SavedYears`. En adapter i `data` uppfyller en port, till exempel `github-live.ts`, `writer-live.ts` och `saved-local.ts`. `saved-local.ts` sparar åren i `localStorage`, så de finns kvar när man laddar om sidan. GitHub har både en falsk och en riktig adapter, och med `?live` i adressen väljer `main.ts` den riktiga. Den falska gör att vi kan bygga och testa utan nycklar och nätverk.

Skribenten följer samma mönster. `facts.ts` i `domain` gör statistiken till meningar, och `main.ts` väljer `writer-live.ts` eller `writer-fake.ts` med `?live`.

Nycklarna ligger bara i `.env` och läses av funktionerna i `netlify/functions`, som körs på servern. Webbläsaren anropar bara våra egna adresser `/api/github` och `/api/summary`. Om nyckeln låg i webbläsaren skulle vem som helst kunna läsa den i DevTools.

Projektet har inga paket som skickas till webbläsaren. Vi använder TypeScript för typerna, Vite för att köra och bygga appen, ESLint med typescript-eslint för att kolla koden och beroendereglerna, och @types/node för typerna i serverfunktionerna.

## Beslut

### Daniel

Vad vi valde: parse-github.ts kollar och gör om svaret från GitHub innan appen använder det.

Alternativet: Att använda svaret direkt i github-live.ts, utan att kolla det.

Varför: Svaret kommer utifrån och kan sakna fält, till exempel login. Då får man ett tydligt fel i stället för att sidan går sönder. Resten av appen ser bara appens egna namn, som days och repos, inte GitHubs.

### Bryan

Vad vi valde: Att visa statistiken direkt och uppdatera sammanfattningen separat när skribenten svarar.

Alternativet: Att vänta på både statistiken och sammanfattningen innan hela vyn visas.

Varför: Användaren behöver inte vänta på AI:n för att se statistiken. Om skribenten inte svarar visas ett felmeddelande samtidigt som statistiken fortfarande är tillgänglig.

### Lumi

Vad vi valde:

Alternativet:

Varför:

### Raul

Vad vi valde:

Alternativet:

Varför:

## Buggen vi hittade

- [Sidan visade ingen data när alla dagar hade 0 bidrag](https://github.com/Daniel-Ringel/u07-group3/issues/9)
- [longestRun räknade fel längsta svit](https://github.com/Daniel-Ringel/u07-group3/issues/10)