// Det som syns på sidan. UI:t vet inte varifrån datan kommer.
// Text utifrån sätts med textContent, aldrig med innerHTML.
import { total } from "../domain/stats";
import type { Year } from "../domain/year";

function text(tag: string, content: string): HTMLElement {
  const element = document.createElement(tag);
  element.textContent = content;
  return element;
}

function link(content: string, href: string): HTMLAnchorElement {
  const element = document.createElement("a");
  element.textContent = content;
  element.href = href;
  return element;
}

export function renderForm(
  root: HTMLElement,
  onSubmit: (login: string) => void,
): void {
  const input = document.createElement("input");
  input.name = "login";
  input.required = true;
  input.autocomplete = "off";

  const label = text("label", "Användarnamn på GitHub ");
  label.append(input);

  const form = document.createElement("form");
  form.append(label, text("button", "Visa året"));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    onSubmit(input.value.trim());
  });

  root.replaceChildren(text("h1", "Året i kod"), form);
  input.focus();
}

export function renderYear(
  root: HTMLElement,
  login: string,
  total: number,
  bestDay: string | null,
  topLanguage: string | null,
  longestRun: number,
  onSave: () => void,
): (summary: string) => void {
  // Visa alltid bidrag, även när noll
  const number = text("p", `${total} bidrag!`);
  number.className = "number";

  let bestDayElement: HTMLElement;
  let topLanguageElement: HTMLElement;
  let longestRunElement: HTMLElement;
  
  // Rendera bästa dagen
  if(!bestDay) {
    bestDayElement = text("p", "Hittade inte den bästa dagen")
  }else{
    bestDayElement = text("p", `${bestDay} var din bästa dag!`);
  }
  
  // Rendera mest frekventa språket
  if(!topLanguage) {
    topLanguageElement = text("p", "Hittade inte det mest använda språket")
  }else{
    topLanguageElement = text("p", `${topLanguage} använde du mest!`);
  }
  
  // Rendera längsta sviten
  if(!longestRun) {
    longestRunElement = text("p", "Hittade inte den längsta sviten")
  }else{
    longestRunElement = text("p", `Du skrev i längst ${longestRun} dagar!`)
  }

  const summaryElement = text("p", "Skriver sammanfattning …");

  root.replaceChildren(
    text("h1", `${login}, året i kod`),
    number,
    link("Ett år till", "#/"),
    bestDayElement,
    topLanguageElement,
    longestRunElement,
    summaryElement,
    saveButton(onSave),
  );

  return (summary: string): void => {
    summaryElement.textContent = summary;
  };
}

export function renderLoading(root: HTMLElement, message: string): void {
  root.replaceChildren(text("p", message));
}

export function renderError(root: HTMLElement, message: string): void {
  const error = text("p", message);
  error.className = "error";
  root.replaceChildren(
    text("h1", "Något gick snett"),
    error,
    link("Tillbaka", "#/"),
  );
}

export function renderNotFound(root: HTMLElement): void {
  root.replaceChildren(
    text("h1", "Sidan finns inte"),
    link("Till startsidan", "#/"),
  );
}

export function renderSaved(root: HTMLElement, years: Year[]): void {
  const list = document.createElement("ul");
  for (const year of years) {
    const item = document.createElement("li");
    item.append(
      link(
        `${year.login}: ${total(year.days)}
    bidrag`,
        `#/u/${encodeURIComponent(year.login)}`,
      ),
    );
    list.append(item);
  }

  root.replaceChildren(
    text("h1", "Sparade år"),
    years.length === 0 ? text("p", "inget sparat än.") : list,
    link("Tillbaka", "#/"),
  );
}

function saveButton(onSave: () => void): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "Spara året";
  button.addEventListener("click", () => {
    onSave();
    button.textContent = "Sparat";
  });
  return button;
}
