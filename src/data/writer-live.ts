import type { Writer } from "../domain/ports";

export const writerLive: Writer = {
  async write(facts: string[]): Promise<string> {
    const response = await fetch("/api/summary", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ facts }),
    });

    const data: unknown = await response.json();

    if (typeof data !== "object" || data === null) {
      throw new Error("Ogiltigt svar från skribenten.");
    }

    if (!response.ok) {
      if ("error" in data && typeof data.error === "string") {
        throw new Error(data.error);
      }

      throw new Error(`Skribenten svarade ${response.status}.`);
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