/**
 * @fileoverview Github Statistik
 * @module src/domain/stats
 * @requires 
 * @see {@link doc/stats}
 * @author @lumiwyou
 */

import type { Day, Repo } from "./year";
import type { Dictionary } from "./types";

// Statistiken räknas fram här, med rena funktioner:
// samma data in ger alltid samma svar ut.
//
// Startrepot räknar fram en enda sak: antalet bidrag. Resten skriver ni,
// till exempel den bästa dagen, den längsta sviten och det mest använda språket.

export function bestDay(days: Day[]): string {
  if(days.length == 0) {
    return "NO_DAYS"
  }
  if(total(days) == 0) {
    return "NO_COMMITS"
  }
  let foundBestDay: Day = days[0];
  days.forEach((day) => {
    // Om day.count är högre eller lika med foundBestDay.count tar den över
    // Den sista med lika eller högre tar över sist.
    if(day.count >= foundBestDay.count) {
      foundBestDay = day
    }
  })
  return foundBestDay.date
}

export function longestRun(days: Day[]): number {
  let currentRun: number = 0;
  let longestRun: number = 0;
  days.forEach((day) => {
    // Kontrollera om en commit gjordes
    if(day.count > 0) {
      // Förläng svit
      currentRun++
    }
    
    // Om nuvarande svit längre än längsta svit, ersätt
    if(currentRun > longestRun) {
      longestRun = currentRun
    }
    
    // Återställ om slut på svit (ingen commit gjordes)
    if(day.count <= 0) {
      currentRun = 0
    }
  })
  return longestRun
}

export function mostUsedLanguage(repos: Repo[]): string {
  if(repos.length == 0) {
    return "NO_REPOS"
  }
  const foundLanguages: Dictionary<number> = {};
  repos.forEach((repo) => {
    if(!repo.language) {
      repo.language = "unknown"
    }
    if(!foundLanguages[repo.language]) {
      foundLanguages[repo.language] = 0
    }
    foundLanguages[repo.language] += 1
  })
  
  let topLanguage: {
    language: string,
    count: number
  } | undefined;
  for(const language in foundLanguages) {
    if(!topLanguage || foundLanguages[language] >= topLanguage.count) {
      topLanguage = {
        language: language,
        count: foundLanguages[language]
      }
    }
  }
  
  if(!topLanguage) {
    return "NOT_FOUND"
  }

  return topLanguage.language
}

export function total(days: Day[]): number {
  return days.reduce((sum, day) => sum + day.count, 0);
}
