import type { GitHubSource } from "../domain/ports";
import { isRecord, parseYear } from "./parse-github";

// Ger serverns egen feltext om den finns, annars statuskoden.
export const errorMessage = (status: number, body: unknown): string => {
    if (isRecord(body) && typeof body.error === "string") {
        return body.error;
    }
    return `GitHub svarade ${status}`;
};

// Försöker läsa serverns JSON och skickar den till errorMessage. 
export const readError = async (response: Response): Promise<string> => {
  // Om svaret redan är läst går det inte att läsa igen.
  if (response.bodyUsed) {
    return errorMessage(response.status, null);
  }
  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    // Inte JSON. body blir null.
  }
  return errorMessage(response.status, body);
};

// Hämtar ett år från GitHub via servern och kollar det med parseYear.
export const githubLive: GitHubSource = {
    async getYear(login) {
        if (login === "") throw new Error("Login saknas.");
        const response = await fetch(`/api/github?login=${encodeURIComponent(login)}`);
        if (!response.ok) throw new Error(await readError(response));

        const data: unknown = await response.json();
        return parseYear(data);
    },
};