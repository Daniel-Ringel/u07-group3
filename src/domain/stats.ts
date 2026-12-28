/**
 * @fileoverview Beräknar årsstatistik från github-data
 * @module src/domain/stats
 * @requires 
 * @see {@link docs/module/stats}
 * @author Lumi Hyväri <lumi.hyvari@gmail.com>
 */

import type { Day, Repo } from "./year";
import type { Dictionary } from "./types";

/**
 * Hittar den bästa dagen genom linjär sökning efter maxvärde (max-commits)
 *
 * @param days En array av dagar (indata)
 * @returns Den bästa dagen
 */
export function findBestDay(days: Day[]): Day {
  // Validera input
  if(!days || days.length == 0 || total(days) == 0) {
    throw new Error("Inga dagar passerades till findBestDay")
  }
  
  // Linjär sökning efter maxvärde med .reduce()
  const foundBestDay: Day = days.reduce((currentBestDay, currentDay) => {
    // Använder ternary operators för att returnera den nuvarande bästa dagen till callback
    // Om currentBestDay är högre eller lika med currentDay returneras den, annars currentDay.
    // Använder >= för att forcera kronologisk ordning där den första bästa dagen förblir den bästa dagen tills slut.
    return (currentBestDay && currentBestDay.count >= currentDay.count) ? currentBestDay : currentDay
  }, days[0])
  
  // Om ingen bästa dag hittades slängs ett felmeddelande
  if(!foundBestDay) {
    throw new Error("Ingen bästa dag hittades")
  }
  
  return foundBestDay
}

export function findLongestRun(days: Day[]): number {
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

export function findMostUsedLanguage(repos: Repo[]): string {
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
