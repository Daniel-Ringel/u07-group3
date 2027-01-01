# Året i kod

Grupp 3: Daniel, Bryan, Lumi och Raul.

Appen visar hur någons år på GitHub har sett ut.

Länk: (Publicerad länk här)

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

(fyll i)

## Beslut

### Daniel

Vad vi valde: parse-github.ts kollar och gör om svaret från GitHub innan appen använder det.

Alternativet: Att använda svaret direkt i github-live.ts, utan att kolla det.

Varför: Svaret kommer utifrån och kan sakna fält, till exempel login. Då får man ett tydligt fel i stället för att sidan går sönder. Resten av appen ser bara appens egna namn, som days och repos, inte GitHubs.

### Bryan

Vad vi valde:

Alternativet:

Varför:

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