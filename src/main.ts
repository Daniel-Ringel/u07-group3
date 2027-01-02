import { githubFake } from "./data/github-fake";
import { githubLive } from "./data/github-live";
import { writerFake } from "./data/writer-fake";
import { writerLive } from "./data/writer-live";
import { isValidLogin } from "./domain/login";
import type { GitHubSource, Writer } from "./domain/ports";
import { total, bestDay, longestRun, mostUsedLanguage } from "./domain/stats";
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

async function showYear(params: Params): Promise<void> {
  // Adressen är data utifrån. Ett ogiltigt namn ger "Sidan finns inte".
  const login = params.login;
  if (!isValidLogin(login)) return showNotFound();

  renderLoading(app, "Hämtar året …");
  try {
    const year = await github.getYear(login);
    const contributions = total(year.days);
    const best = bestDay(year.days);
    const language = mostUsedLanguage(year.repos);
    const streak = longestRun(year.days);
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
