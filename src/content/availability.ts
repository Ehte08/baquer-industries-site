/**
 * The availability badge that appears in the hero and the footer.
 *
 * This used to be the hard-coded string "Taking projects — Q3 2026", which
 * quietly went out of date on 1 October and sat there telling visitors the
 * studio was booking a quarter that had already ended. A date typed into a
 * site nobody edits will always rot eventually, so this works it out instead.
 *
 * It is evaluated when the page loads, not when the site is built, so it
 * stays correct for every visitor without anyone redeploying.
 */

/**
 * Set this to take manual control of the badge, for example when you are
 * fully booked or want to point at a specific quarter:
 *
 *   export const OVERRIDE = "Booked through March";
 *   export const OVERRIDE = "Taking projects for Q2 2027";
 *
 * Leave it null and the quarter below is worked out automatically.
 */
export const OVERRIDE: string | null = null;

/**
 * Once a quarter is nearly over you are realistically booking the next one,
 * so the badge rolls forward this many days before it ends.
 */
const ROLL_FORWARD_DAYS = 21;

const DAY_MS = 86_400_000;

/** "Taking projects for Q4 2026", or whatever OVERRIDE says. */
export function availabilityLabel(now: Date = new Date()): string {
  if (OVERRIDE) return OVERRIDE;

  let quarter = Math.floor(now.getMonth() / 3) + 1;
  let year = now.getFullYear();

  // Day 0 of the month after the quarter ends is the quarter's last day.
  const quarterEnd = new Date(year, quarter * 3, 0);
  const daysLeft = (quarterEnd.getTime() - now.getTime()) / DAY_MS;

  if (daysLeft < ROLL_FORWARD_DAYS) {
    quarter += 1;
    if (quarter > 4) {
      quarter = 1;
      year += 1;
    }
  }

  return `Taking projects for Q${quarter} ${year}`;
}
