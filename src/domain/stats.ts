import type { Day } from "./year";

// Statistiken räknas fram här, med rena funktioner:
// samma data in ger alltid samma svar ut.
//
// Startrepot räknar fram en enda sak: antalet bidrag. Resten skriver ni,
// till exempel den bästa dagen, den längsta sviten och det mest använda språket.

export function bestDay(days: Day[]): Day | undefined {
  let foundBestDay: Day | undefined = undefined;
  days.forEach((day) => {
    // Om day.count är högre eller lika med foundBestDay.count tar den över
    // Den sista med lika eller högre tar över sist.
    if(!foundBestDay || day.count >= foundBestDay.count) {
      foundBestDay = day
      return
    }
  })
  return foundBestDay
}

export function total(days: Day[]): number {
  return days.reduce((sum, day) => sum + day.count, 0);
}