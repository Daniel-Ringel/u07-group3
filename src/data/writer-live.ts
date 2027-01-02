import type { Writer } from "../domain/ports";

// Läser serverns feltext om den finns, annars statuskoden.
async function readError(response: Response): Promise<string> {
  try {
    const data: unknown = await response.json();

    if (
      typeof data === "object" &&
      data !== null &&
      "error" in data &&
      typeof data.error === "string" &&
      data.error.trim() !== ""
    ) {
      return data.error;
    }
  } catch {
    // Svaret är inte giltig JSON.
  }

  return `Skribenten svarade ${response.status}.`;
}

export const writerLive: Writer = {
  async write(facts: string[]): Promise<string> {
    const response = await fetch("/api/summary", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ facts }),
    });

    if (!response.ok) {
      throw new Error(await readError(response));
    }

    let data: unknown;

    try {
      data = await response.json();
    } catch {
      throw new Error("Ogiltigt svar från skribenten.");
    }

    if (typeof data !== "object" || data === null) {
      throw new Error("Ogiltigt svar från skribenten.");
    }

    if (
      !("text" in data) ||
      typeof data.text !== "string" ||
      data.text.trim() === ""
    ) {
      throw new Error("Svaret saknar giltig text.");
    }

    return data.text;
  },
};
