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

**Vad vi valde:** 
- **A1:** `stats.ts` innehåller rena funktioner (`findBestDay`, `findMostUsedLanguage`, `findLongestRun`, `total`) som beräknar statistisk fakta utifrån de passerade `year.repos[/days]` och returnerar det till anroparen i den rätta datatypen. En validering av parametrar sker inom varje statistikfunktion och vid felaktig data kastas ett felmeddelande till anroparen.
```ts
function findBestDay(days: Day[]): Day 
function findLongestRun(days: Day[]): number
function findMostUsedLanguage(repos: Repo[]): string
function total(days: Day[]): number
``` 
- **A2:** `processYear` är en wrapper-funktion som anropar `stats`-funktionerna och validerar svaren där var enskilt svar kan vara `null` (vid felkast) eller sin respektive datatyp (vid lyckad return). Dessa svar lagras inom interface:t `YearStats` och returneras till anroparen.
```ts
interface YearStats {
  bestDay: string | null,
  topLanguage: string | null
  longestStreak: number,
  totalCommits: number
}
```
> `processYear` tar svaret `Day.datum` och skriver in det i`bestDay` (därmed blir typen `string` istället för `Day` som returneras från `findBestDay`.
- **A3:** `main` tar fram `Year`-datan från Github live eller använder mock-datan. `year` passeras sedan till `processYear` som anropar vidare `stats`-funktionerna och returnerar `YearStats`. Var enskild statistisk fakta passeras sedan till `renderYear` vid anrop som antingen `null` eller sin rätta datatyp.
- **A4:** `renderYear` validerar de statistiska parametrarna och renderar beräknad data i paragrafer och feltext vid saknad data (`null`).
```ts
function renderYear(
  root: HTMLElement,
  login: string,
  total: number,
  bestDay: string | null,
  topLanguage: string | null,
  longestRun: number,
  onSave: () => void,
): (summary: string) => void
```
***CI/CD***
- **A5:** `test_stats.ts` innehåller olika testfall (`normal`, `zero_commits`, ... ) som validerar `stats`-funktionerna. En egen assert-funktion som tar emot en expression som ska kontrolleras används och vid felaktig output kastas ett fel.
```ts
function assert(target: unknown, output: unknown, operation: ComparisonOperator, value: unknown): void
```
- **A6:** `test_all.ts` importerar och kör `test_stats.ts`. `npm run test` kör alla tester.
- **A7:** `typecheck.yml` innehåller en workflow som kontrollerar hur valid typescript koden vid push/merge till `dev`/`main` är.

**Alternativet:**
- `stats`-funktionerna kastar inte fel och istället returnerar felkoder som sedan valideras inom `renderYear`.
- `main` anropar `stats`-funktionerna och tar enskilda värden och passerar till `renderYear` utan validering.

**Varför:**
|Beslut|Kod|Motivering |
|--|--|--|
| Rena funktioner inom `stats` som beräknar statistisk fakta med validering och linjära sökningar och kastar fel vid invalid data. | A1 | Det finns inte behov av något mer än rena funktioner. En linjär sökning användes eftersom vi itererar datan kronologiskt och för att beräkna summor (inte för att hitta specifika värden). Felkast används eftersom det är ineffektivt att returnera felkoder då dessa behöver kontrolleras där ett felkast leder till handling och korrigering. |
| `processYear` och `YearStats` | A2 | En wrapper-funktion användes eftersom flera anrop och validering inom `main` kan leda till högre komplexitet och merge conflicts. Kompartmentalisering hjälper att hålla koden strukturerad där olika funktioner/moduler har eget ansvar. `YearStats` används för att returnera datan från stacken till anroparen.
| `main` tar fram årsdatan och beräknar via `stats` och passerar enskilda fält till `renderYear` | A3 |  |
| `renderYear` validerar statistiska parametrar och renderar antingen hittad fakta eller feltext | A4 | Rendering bör hanteras av `render` modulen och inte någon annan, därmed tas faktatext/feltext fram här och renderas på användarens skärm. Validering sker här eftersom `main` kan passera `null` värden vid fel.
| `test_stats` och `assert` | A5 | Testfall användes vid utveckling och kvalitetskontroll av `stats` funktionerna. Detta för att säkerställa att algoritmerna kan korrekt hantera olika kantfall. En egen assert funktion skrevs eftersom uppgiften var begränsad till de ramverk som fanns tillgängliga (javascript/typescript har inga TDD-ramverk inbyggda ur min kunskap).
| `test_all` | A6 | En central funktion som anropar alla eventuella testmoduler gör TDD enklare då du behöver inte köra alla tester individuellt.
| `typecheck` workflow | A7 | En workflow (`typecheck.yml`) skapades för att säkerställa att åtminstone all kod som mergas/pushas till `dev` eller `main` är korrekt typescript. Detta fångar upp fel tidigt och gör undviker problematik framöver.

### Raul

Vad vi valde: Vi valde att spara året i localStorage i porten savedYears.

Alternativet: Vi sparar bara användarnamnet och hämtar året när listan visas.

Varför: Varför: För att listan då kan visa antalet bidrag direkt utan att göra nya anrop till GitHub. Det dåliga är att siffran inte uppdateras förrän man sparar året igen. Det som sparas i localStorage kontrolleras i saved-local.ts eftersom man kan ändra det i DevTools.

## Buggen vi hittade

- [Sidan visade ingen data när alla dagar hade 0 bidrag](https://github.com/Daniel-Ringel/u07-group3/issues/9)
- [longestRun räknade fel längsta svit](https://github.com/Daniel-Ringel/u07-group3/issues/10)
