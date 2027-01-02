import { githubFake } from "./data/github-fake";
import { githubLive } from "./data/github-live";
import { writerFake } from "./data/writer-fake";
import { writerLive } from "./data/writer-live";
import { isValidLogin } from "./domain/login";
import type { GitHubSource, Writer } from "./domain/ports";
import { total, findBestDay, findLongestRun, findMostUsedLanguage } from "./domain/stats";
import { buildFacts } from "./domain/facts";
import {
  renderError,
  renderForm,
  renderLoading,
  renderNotFound,
  renderYear,
  renderSaved,
} from "./ui/render";
import { navigate, startRouter, type Params } from "./ui/router";
import type { Year } from "./domain/year"
import { savedLocal } from "./data/saved-local";

// main.ts är den enda filen som känner till alla delar.
// Här väljs adaptrarna, och här kopplas vägarna till vyerna.

// Än så länge finns bara den falska adaptern. När ni har skrivit den riktiga
// väljer ni mellan dem här, till exempel med ?live i adressen:
//
//   const live = new URLSearchParams(location.search).has("live");
//   const github: GitHubSource = live ? githubLive : githubFake;
//
// Samma sak gäller skribenten och de sparade åren.

// Med ?live i adressen används den riktiga GitHub-adaptern, annars den falska.
const live = new URLSearchParams(location.search).has("live");
const github: GitHubSource = live ? githubLive : githubFake;
const writer: Writer = live ? writerLive : writerFake;

function findApp(): HTMLElement {
  const element = document.querySelector<HTMLElement>("#app");
  if (!element) throw new Error("Hittar inte #app i index.html.");
  return element;
}

const app = findApp();

// --- Vägen "/": formuläret ---

function showForm(): void {
  renderForm(app, goToYear);
}

// Formuläret anropar den här när användaren har skrivit ett namn.
function goToYear(login: string): void {
  navigate(`/u/${encodeURIComponent(login)}`);
}

// --- Vägen "/u/:login": någons år ---

interface YearStats {
  bestDay: string | null,
  topLanguage: string | null
  longestStreak: number,
  totalCommits: number
}

async function processYear(year: Year): Promise<YearStats> {
  const yearStats: YearStats = {
    bestDay: null,
    topLanguage: null,
    longestStreak: 0,
    totalCommits: 0
  }
  
  // Hitta bästa dagen och hantera fel
  try {
    yearStats.bestDay = findBestDay(year.days).date
  } catch {
    yearStats.bestDay = null
  }
  
  // Hitta mest frekventa språket och hantera fel
  try {
    yearStats.topLanguage = findMostUsedLanguage(year.repos)
  } catch {
    yearStats.topLanguage = null
  }
  
  // Hitta den längsta commit-streaken och hantera fel
  try {
    yearStats.longestStreak = findLongestRun(year.days)
  } catch {
    yearStats.longestStreak = 0
  }
  
  // Hitta antalet commits
  try {
    yearStats.totalCommits = total(year.days)
  } catch {
    yearStats.totalCommits = 0
  }
  
  return yearStats
}

async function showYear(params: Params): Promise<void> {
  // Adressen är data utifrån. Ett ogiltigt namn ger "Sidan finns inte".
  const login = params.login;
  if (!isValidLogin(login)) return showNotFound();

  renderLoading(app, "Hämtar året …");
  try {
    renderYear(app, year.login, contributions, best, language, streak);
    const year: Year = await github.getYear(login)
    const yearStats: YearStats = await processYear(year)
    const contributions = yearStats.totalCommits
    const best = yearStats.bestDay
    const language = yearStats.topLanguage
    const streak = yearStats.longestStreak
    
    const showSummary = renderYear(
      app,
      year.login,
      contributions,
      best,
      language,
      streak,
      () => savedLocal.save(year),
    );

    try {
      const facts = buildFacts(
        year.login,
        contributions,
        best,
        language,
        streak,
      );

      const summary = await writer.write(facts);
      showSummary(summary);
    } catch (error) {
      showSummary(
        error instanceof Error
          ? error.message
          : "Sammanfattningen kunde inte hämtas.",
      );
    }
  } catch (error) {
    renderError(
      app,
      error instanceof Error ? error.message : "Något gick fel.",
    );
  }
}

// --- Allt annat ---

function showNotFound(): void {
  renderNotFound(app);
}

// Vägarna. Routern kör vyn för den väg som matchar adressen.
// Två vägar finns. Den tredje, sidan med de sparade åren, lägger ni till.
startRouter(
  [
    { path: "/", view: showForm },
    { path: "/u/:login", view: showYear },
    { path: "/sparade", view: showSaved },
  ],
  showNotFound,
);

function showSaved(): void {
  renderSaved(app, savedLocal.list());
}
