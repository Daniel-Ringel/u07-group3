import type { GitHubSource } from "../domain/ports";
import { parseYear } from "./parse-github";

export const githubLive: GitHubSource = {
    async getYear(login) {
        const response = await fetch(`/api/github?login=${encodeURIComponent(login)}`);
        if (!response.ok) throw new Error(`GitHub svarade ${response.status}`);

        const data: unknown = await response.json();
        return parseYear(data);
    },
};