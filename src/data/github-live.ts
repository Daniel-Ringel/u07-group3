import type { GitHubSource } from "../domain/ports";
import { isRecord, parseYear } from "./parse-github";

export const errorMessage = (status: number, body: unknown): string => {
    if (isRecord(body) && typeof body.error === "string") {
        return body.error;
    }
    return `GitHub svarade ${status}`;
};

export const readError = async (response: Response): Promise<string> => {
  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    // Inte JSON. body blir null.
  }
  return errorMessage(response.status, body);
};

export const githubLive: GitHubSource = {
    async getYear(login) {
        const response = await fetch(`/api/github?login=${encodeURIComponent(login)}`);
        if (!response.ok) throw new Error(await readError(response));

        const data: unknown = await response.json();
        return parseYear(data);
    },
};