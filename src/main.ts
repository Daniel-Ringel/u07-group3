import { githubFake } from "./data/github-fake";
import { isValidLogin } from "./domain/login";
import type { GitHubSource } from "./domain/ports";
import { total, findBestDay, findLongestRun, findMostUsedLanguage } from "./domain/stats";
import { renderError, renderForm, renderLoading, renderNotFound, renderYear } from "./ui/render";
import { navigate, startRouter, type Params } from "./ui/router";
import type { Year } from "./domain/year"

// main.ts är den enda filen som känner till alla delar.
// Här väljs adaptrarna, och här kopplas vägarna till vyerna.

// Än så länge finns bara den falska adaptern. När ni har skrivit den riktiga
// väljer ni mellan dem här, till exempel med ?live i adressen:
//
//   const live = new URLSearchParams(location.search).has("live");
//   const github: GitHubSource = live ? githubLive : githubFake;
//
// Samma sak gäller skribenten och de sparade åren.
const github: GitHubSource = githubFake;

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

async function showYear(params: Params): Promise<void> {
  // Adressen är data utifrån. Ett ogiltigt namn ger "Sidan finns inte".
  const login = params.login;
  if (!isValidLogin(login)) return showNotFound();

  renderLoading(app, "Hämtar året …");
  try {
    const year: Year = await github.getYear(login)    
    let bestDay: string
    let mostUsedLanguage: string
    let longestRun: number
    
    // Hitta bästa dagen och hantera fel
    try {
      bestDay = findBestDay(year.days).date
    } catch {
      bestDay = "Ingen bästa dag hittades"
    }
    
    // Hitta mest frekventa språket och hantera fel
    try {
      mostUsedLanguage = findMostUsedLanguage(year.repos)
    } catch {
      mostUsedLanguage = "Det mest frekventa språket hittades inte"
    }
    
    // Hitta den längsta commit-streaken och hantera fel
    try {
      longestRun = findLongestRun(year.days)
    } catch {
      longestRun = 0
    }
    
    renderYear(app, year.login, total(year.days), bestDay, mostUsedLanguage, longestRun);
  } catch (error) {
    renderError(app, error instanceof Error ? error.message : "Något gick fel.");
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
  ],
  showNotFound,
);
